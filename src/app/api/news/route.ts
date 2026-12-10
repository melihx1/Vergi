import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { newsInputSchema } from "@/lib/schemas";
import { sanitizeHtml } from "@/lib/sanitize";
import { countInternalLinks } from "@/lib/news";
import { slugify } from "@/lib/utils";
import { SITE } from "@/lib/site";
import { checkBearer } from "@/server/auth";
import { db, hasDb } from "@/server/db";
import { logError } from "@/server/log";
import { clientIp, rateLimit } from "@/server/rate-limit";
import { getPublishedNews } from "@/server/repo";

/** Yayımlanmış haberlerin listesi (herkese açık). */
export async function GET() {
  const news = await getPublishedNews();
  return NextResponse.json(news.map(({ bodyHtml: _b, ...n }) => n));
}

/**
 * Haber yayımlama uç noktası — Claude Code zamanlanmış görevi bu uç noktayı çağırır.
 * Yetkilendirme: Authorization: Bearer <NEWS_API_TOKEN>
 * NEWS_AUTO_PUBLISH=true ise haber doğrudan yayımlanır; aksi halde "review" durumunda editör onayı bekler.
 */
export async function POST(req: Request) {
  if (!rateLimit(`news:${clientIp(req.headers)}`, 10, 60 * 60 * 1000)) return NextResponse.json({ error: "Çok fazla istek" }, { status: 429 });
  if (!checkBearer(req.headers, "NEWS_API_TOKEN")) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  if (!hasDb()) return NextResponse.json({ error: "Veritabanı yapılandırılmamış (DATABASE_URL)" }, { status: 503 });
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Geçersiz JSON" }, { status: 400 }); }
  const parsed = newsInputSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Doğrulama hatası", issues: parsed.error.issues }, { status: 422 });
  const input = parsed.data;
  const bodyHtml = sanitizeHtml(input.bodyHtml);
  const links = countInternalLinks(bodyHtml);
  if (links < 2 || links > 8) return NextResponse.json({ error: `Haberde 2-5 alakalı iç bağlantı olmalı (bulunan: ${links})` }, { status: 422 });
  const hosts = new Set(input.sources.map((s) => new URL(s.url).hostname.replace(/^www\./, "")));
  if (hosts.size < 2) return NextResponse.json({ error: "Kaynaklar en az iki farklı alan adından olmalı" }, { status: 422 });

  const auto = process.env.NEWS_AUTO_PUBLISH === "true";
  const publishAt = input.publishAt ? new Date(input.publishAt) : new Date();
  const status = !auto ? "review" : publishAt > new Date() ? "scheduled" : "published";
  let slug = input.slug ?? slugify(input.title);
  try {
    if (await db().article.findUnique({ where: { slug } })) slug = `${slug}-${Date.now().toString(36)}`;
    // Aynı gün aynı başlıklı içerik tekrarını engelle
    const dup = await db().article.findFirst({ where: { title: input.title, createdAt: { gte: new Date(Date.now() - 36 * 3600 * 1000) } } });
    if (dup) return NextResponse.json({ error: "Bu başlıkla son 36 saatte haber oluşturulmuş", slug: dup.slug }, { status: 409 });
    const a = await db().article.create({
      data: { slug, title: input.title, summary: input.summary, category: input.category, bodyHtml, tags: input.tags, sources: input.sources, origin: input.origin, author: input.origin === "scheduled-task" ? "Güncel Vergiler Ekonomi Masası" : "Editör", status, publishedAt: publishAt },
    });
    if (status === "published") {
      revalidatePath("/");
      revalidatePath("/ekonomi-haberleri");
      revalidatePath(`/haberler/${a.slug}`);
    }
    return NextResponse.json({ ok: true, id: a.id, slug: a.slug, status, url: `${SITE.url}/haberler/${a.slug}`, internalLinks: links }, { status: 201 });
  } catch (e) {
    await logError("api.news.POST", e, { title: input.title });
    return NextResponse.json({ error: "Kayıt hatası" }, { status: 500 });
  }
}
