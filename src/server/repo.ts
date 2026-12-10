import "server-only";
import { cache } from "react";
import { SEED_PARAMS } from "@/lib/params";
import { FORECAST, type ForecastConfig } from "@/lib/forecast";
import type { YearParams } from "@/lib/types";
import type { NewsArticle } from "@/lib/news";
import seedNews from "@/data/news.generated.json";
import { db, hasDb } from "./db";
import { logError } from "./log";

const toStatus = (s: string) => s.replace("_", "-") as YearParams["status"];

/**
 * Vergi parametrelerini yıl bazında döndürür. Veritabanı yapılandırılmışsa güncel (isCurrent)
 * TaxRecord kayıtları tohum yapısının üzerine yazılır. Geçmiş yıl kayıtları ayrı tutulduğu için
 * bir oran güncellemesi önceki yılların hesaplamalarını etkilemez.
 */
export const getParamsMap = cache(async (): Promise<Record<number, YearParams>> => {
  if (!hasDb()) return SEED_PARAMS;
  try {
    const rows = await db().taxRecord.findMany({ where: { isCurrent: true, approval: "approved" } });
    const out: Record<number, YearParams> = structuredClone(SEED_PARAMS);
    for (const r of rows) {
      const base = out[r.year] ?? (out[r.year] = { ...structuredClone(SEED_PARAMS[Math.max(...Object.keys(SEED_PARAMS).map(Number))]), year: r.year });
      const target = base as unknown as Record<string, unknown>;
      const source = r.sourceTitle ? { title: r.sourceTitle, url: r.sourceUrl ?? undefined, date: r.sourceDate?.toISOString().slice(0, 10) } : undefined;
      target[r.key] = r.key === "mtv" ? { ...(r.value as object), status: toStatus(r.status) } : { value: r.value, status: toStatus(r.status), source, note: r.note ?? undefined };
    }
    return out;
  } catch (e) {
    await logError("repo.getParamsMap", e);
    return SEED_PARAMS;
  }
});

export const getForecastConfig = cache(async (): Promise<ForecastConfig> => {
  if (!hasDb()) return FORECAST;
  try {
    const row = await db().forecastConfig.findFirst({ where: { archivedAt: null }, orderBy: { calculatedAt: "desc" } });
    return (row?.config as unknown as ForecastConfig) ?? FORECAST;
  } catch (e) {
    await logError("repo.getForecastConfig", e);
    return FORECAST;
  }
});

function rowToArticle(a: {
  slug: string; title: string; summary: string; category: string; publishedAt: Date | null; updatedAt: Date; author: string; origin: string; status: string; tags: string[]; bodyHtml: string; sources: unknown;
}): NewsArticle {
  return {
    slug: a.slug, title: a.title, summary: a.summary, category: a.category, publishedAt: (a.publishedAt ?? a.updatedAt).toISOString(), updatedAt: a.updatedAt.toISOString(),
    author: a.author, origin: a.origin as NewsArticle["origin"], status: a.status as NewsArticle["status"], tags: a.tags, bodyHtml: a.bodyHtml, sources: a.sources as NewsArticle["sources"],
  };
}

export const getPublishedNews = cache(async (): Promise<NewsArticle[]> => {
  if (!hasDb()) return (seedNews as NewsArticle[]).filter((n) => n.status === "published");
  try {
    // "scheduled" durumundaki haberler yayın zamanı geldiğinde otomatik görünür.
    const rows = await db().article.findMany({
      where: { OR: [{ status: "published" }, { status: "scheduled", publishedAt: { lte: new Date() } }] },
      orderBy: { publishedAt: "desc" },
      take: 200,
    });
    return rows.map(rowToArticle);
  } catch (e) {
    await logError("repo.getPublishedNews", e);
    return (seedNews as NewsArticle[]).filter((n) => n.status === "published");
  }
});

export async function getNewsBySlug(slug: string) {
  return (await getPublishedNews()).find((n) => n.slug === slug) ?? null;
}

export async function getSeoOverride(path: string) {
  if (!hasDb()) return null;
  try {
    return await db().seoOverride.findUnique({ where: { path } });
  } catch {
    return null;
  }
}
