"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import type { DataStatus } from "@prisma/client";
import { createSession, currentAdmin, destroySession, verifyCredentials } from "./auth";
import { db } from "./db";
import { logError } from "./log";
import { clientIp, rateLimit } from "./rate-limit";
import { sanitizeHtml } from "@/lib/sanitize";
import { slugify } from "@/lib/utils";

async function requireAdmin() {
  const a = await currentAdmin();
  if (!a) redirect("/admin/giris");
  return a;
}
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const toDbStatus = (s: string) => s.replace("-", "_") as DataStatus;
function revalidateSite() {
  revalidatePath("/", "layout");
}

/* ---------- Oturum ---------- */
export async function loginAction(_: unknown, f: FormData) {
  const ip = clientIp(await headers());
  if (!rateLimit(`login:${ip}`, 8, 15 * 60 * 1000)) return { error: "Çok fazla deneme. 15 dakika sonra tekrar deneyin." };
  const email = str(f, "email").toLowerCase();
  const ok = await verifyCredentials(email, str(f, "password")).catch(() => false);
  if (!ok) return { error: "E-posta veya şifre hatalı." };
  await createSession(email);
  redirect("/admin");
}
export async function logoutAction() {
  await destroySession();
  redirect("/admin/giris");
}

/* ---------- Haberler ---------- */
const articleSchema = z.object({
  title: z.string().min(10).max(160), summary: z.string().min(30).max(400), category: z.string().min(2),
  bodyHtml: z.string().min(50), status: z.enum(["draft", "review", "scheduled", "published", "archived"]),
});
export async function saveArticleAction(_: unknown, f: FormData) {
  await requireAdmin();
  const parsed = articleSchema.safeParse({ title: str(f, "title"), summary: str(f, "summary"), category: str(f, "category"), bodyHtml: str(f, "bodyHtml"), status: str(f, "status") });
  if (!parsed.success) return { error: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(" · ") };
  let sources: unknown;
  try {
    sources = JSON.parse(str(f, "sources") || "[]");
  } catch {
    return { error: "Kaynaklar geçerli JSON olmalı: [{\"title\":…,\"url\":…}]" };
  }
  const id = str(f, "id");
  const publishedAt = str(f, "publishedAt") ? new Date(str(f, "publishedAt")) : new Date();
  const data = { ...parsed.data, bodyHtml: sanitizeHtml(parsed.data.bodyHtml), sources: sources as object, tags: str(f, "tags").split(",").map((t) => t.trim()).filter(Boolean), publishedAt, seoTitle: str(f, "seoTitle") || null, seoDescription: str(f, "seoDescription") || null };
  try {
    if (id) await db().article.update({ where: { id }, data });
    else await db().article.create({ data: { ...data, slug: slugify(parsed.data.title) + "-" + Date.now().toString(36), origin: "manual" } });
  } catch (e) {
    await logError("admin.saveArticle", e);
    return { error: "Kaydedilemedi" };
  }
  revalidateSite();
  redirect("/admin/haberler");
}
export async function setArticleStatusAction(f: FormData) {
  await requireAdmin();
  const status = str(f, "status") as "published" | "archived" | "review";
  await db().article.update({ where: { id: str(f, "id") }, data: { status, ...(status === "published" ? { publishedAt: new Date() } : {}) } });
  revalidateSite();
}
export async function deleteArticleAction(f: FormData) {
  await requireAdmin();
  await db().article.delete({ where: { id: str(f, "id") } });
  revalidateSite();
}

/* ---------- Vergi verileri (sürümlü) ---------- */
export async function saveTaxRecordAction(_: unknown, f: FormData) {
  const admin = await requireAdmin();
  let value: unknown;
  try {
    value = JSON.parse(str(f, "value"));
  } catch {
    return { error: "Değer geçerli JSON olmalı" };
  }
  const id = str(f, "id");
  const prev = await db().taxRecord.findUnique({ where: { id } });
  if (!prev) return { error: "Kayıt bulunamadı" };
  // Eski kayıt silinmez; yeni sürüm oluşturulur ve eskisi arşivlenir.
  await db().$transaction([
    db().taxRecord.update({ where: { id }, data: { isCurrent: false } }),
    db().taxRecord.create({
      data: {
        key: prev.key, name: prev.name, categoryId: prev.categoryId, year: prev.year, version: prev.version + 1, isCurrent: true, value: value as object,
        status: toDbStatus(str(f, "status")), sourceTitle: str(f, "sourceTitle") || null, sourceUrl: str(f, "sourceUrl") || null,
        sourceDate: str(f, "sourceDate") ? new Date(str(f, "sourceDate")) : null, legalRef: str(f, "legalRef") || null, note: str(f, "note") || null,
        validFrom: prev.validFrom, validTo: prev.validTo, approvedBy: admin, approvedAt: new Date(), lastVerifiedAt: new Date(),
      },
    }),
  ]);
  revalidateSite();
  redirect(`/admin/vergi-verileri?yil=${prev.year}`);
}
export async function addCategoryAction(f: FormData) {
  await requireAdmin();
  const name = str(f, "name");
  if (name.length < 3) return;
  await db().taxCategory.create({ data: { name, slug: slugify(name) } });
  revalidatePath("/admin/vergi-verileri");
}
export async function createTaxRecordAction(f: FormData) {
  const admin = await requireAdmin();
  const year = Number(str(f, "year"));
  const key = str(f, "key");
  if (!key || !year) return;
  await db().taxRecord.create({ data: { key, name: str(f, "name") || key, year, categoryId: str(f, "categoryId") || null, value: {}, status: "eksik", approvedBy: admin, approvedAt: new Date() } });
  revalidatePath("/admin/vergi-verileri");
}

/* ---------- Onay bekleyen değişiklikler ---------- */
export async function reviewChangeAction(f: FormData) {
  const admin = await requireAdmin();
  const c = await db().pendingChange.findUnique({ where: { id: str(f, "id") } });
  if (!c || c.approval !== "pending") return;
  const approve = str(f, "decision") === "approve";
  if (approve) {
    const cur = await db().taxRecord.findFirst({ where: { key: c.key, year: c.year, isCurrent: true } });
    await db().$transaction([
      ...(cur ? [db().taxRecord.update({ where: { id: cur.id }, data: { isCurrent: false } })] : []),
      db().taxRecord.create({
        data: { key: c.key, name: cur?.name ?? c.key, categoryId: cur?.categoryId, year: c.year, version: (cur?.version ?? 0) + 1, value: c.proposed as object, status: c.status, sourceTitle: c.sourceTitle, sourceUrl: c.sourceUrl, approvedBy: admin, approvedAt: new Date(), lastVerifiedAt: new Date() },
      }),
    ]);
  }
  await db().pendingChange.update({ where: { id: c.id }, data: { approval: approve ? "approved" : "rejected", reviewedBy: admin, reviewedAt: new Date() } });
  revalidateSite();
}

/* ---------- Tahminler ---------- */
export async function saveForecastAction(_: unknown, f: FormData) {
  await requireAdmin();
  let config: unknown;
  try {
    config = JSON.parse(str(f, "config"));
  } catch {
    return { error: "Geçerli JSON değil" };
  }
  const targetYear = Number((config as { targetYear?: number }).targetYear);
  if (!targetYear) return { error: "targetYear alanı gerekli" };
  // Önceki tahmin silinmez, arşivlenir.
  await db().forecastConfig.updateMany({ where: { targetYear, archivedAt: null }, data: { archivedAt: new Date(), replacedNote: str(f, "note") || "Senaryo güncellendi" } });
  await db().forecastConfig.create({ data: { targetYear, config: config as object } });
  revalidateSite();
  return { ok: true };
}

/* ---------- Kaynaklar, SEO, geri bildirim ---------- */
export async function addSourceAction(f: FormData) {
  await requireAdmin();
  const url = str(f, "url");
  if (!/^https:\/\//.test(url)) return;
  await db().legislationSource.create({ data: { title: str(f, "title"), url, institution: str(f, "institution"), publishedAt: str(f, "publishedAt") ? new Date(str(f, "publishedAt")) : null, notes: str(f, "notes") || null } });
  revalidatePath("/admin/kaynaklar");
}
export async function deleteSourceAction(f: FormData) {
  await requireAdmin();
  await db().legislationSource.delete({ where: { id: str(f, "id") } });
  revalidatePath("/admin/kaynaklar");
}
export async function saveSeoAction(f: FormData) {
  await requireAdmin();
  const path = str(f, "path");
  if (!path.startsWith("/")) return;
  await db().seoOverride.upsert({ where: { path }, update: { title: str(f, "title") || null, description: str(f, "description") || null }, create: { path, title: str(f, "title") || null, description: str(f, "description") || null } });
  revalidatePath(path);
  revalidatePath("/admin/seo");
}
export async function resolveFeedbackAction(f: FormData) {
  await requireAdmin();
  await db().feedback.update({ where: { id: str(f, "id") }, data: { resolved: true } });
  revalidatePath("/admin/geri-bildirim");
}
