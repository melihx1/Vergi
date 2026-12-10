import { NextResponse } from "next/server";
import { pendingChangeSchema } from "@/lib/schemas";
import { checkBearer } from "@/server/auth";
import { db, hasDb } from "@/server/db";
import { logError } from "@/server/log";

/** Resmî kaynaklardan tespit edilen değişiklik önerileri. Yayına girmez; yönetici onayına düşer. */
export async function POST(req: Request) {
  if (!checkBearer(req.headers, "DATA_API_TOKEN")) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  if (!hasDb()) return NextResponse.json({ error: "Veritabanı yapılandırılmamış" }, { status: 503 });
  const parsed = pendingChangeSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Doğrulama hatası", issues: parsed.error.issues }, { status: 422 });
  const d = parsed.data;
  try {
    const c = await db().pendingChange.create({ data: { key: d.key, year: d.year, proposed: d.proposed as object, status: d.status === "dogrulama-bekliyor" ? "dogrulama_bekliyor" : d.status, sourceTitle: d.sourceTitle, sourceUrl: d.sourceUrl, reason: d.reason, submittedBy: "api" } });
    return NextResponse.json({ ok: true, id: c.id, approval: "pending" }, { status: 201 });
  } catch (e) {
    await logError("api.pending-changes", e);
    return NextResponse.json({ error: "Kaydedilemedi" }, { status: 500 });
  }
}
