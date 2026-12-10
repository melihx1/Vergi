import type { MetadataRoute } from "next";
import { CALCULATORS } from "@/lib/registry";
import { GUIDES } from "@/data/content/guides";
import { SITE } from "@/lib/site";
import { getPublishedNews } from "@/server/repo";

export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const fixed = ["", "/vergi-hesaplama", "/guncel-vergi-oranlari", "/2027-vergi-artislari", "/vergi-karsilastirma", "/vergi-takvimi", "/ekonomi-haberleri", "/yasal-uyari"];
  const news = await getPublishedNews();
  return [
    ...fixed.map((p) => ({ url: `${SITE.url}${p}`, lastModified: now, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.8 })),
    ...CALCULATORS.map((c) => ({ url: `${SITE.url}/${c.slug}`, lastModified: now, changeFrequency: "monthly" as const, priority: c.popular ? 0.9 : 0.7 })),
    ...GUIDES.map((g) => ({ url: `${SITE.url}/vergi-rehberi/${g.slug}`, lastModified: new Date(g.updatedAt), changeFrequency: "monthly" as const, priority: 0.6 })),
    ...news.map((n) => ({ url: `${SITE.url}/haberler/${n.slug}`, lastModified: new Date(n.updatedAt ?? n.publishedAt), changeFrequency: "never" as const, priority: 0.5 })),
  ];
}
