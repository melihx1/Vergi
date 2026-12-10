import type { MetadataRoute } from "next";
import { CALCULATORS } from "@/lib/registry";
import { GUIDES } from "@/data/content/guides";
export const dynamic = "force-static";
import { SITE } from "@/lib/site";
import { getPublishedNews } from "@/server/repo";

// Statik dışa aktarımda (trailingSlash) URL'ler sonunda / ile üretilir; canonical ile
// tutarlı olması için sitemap de aynı biçimi kullanır.
const slash = process.env.STATIC_EXPORT === "1";
const u = (p: string) => (p === "" ? `${SITE.url}/` : slash ? `${SITE.url}${p}/` : `${SITE.url}${p}`);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const fixed = ["", "/vergi-hesaplama", "/guncel-vergi-oranlari", "/2027-vergi-artislari", "/vergi-karsilastirma", "/vergi-takvimi-2027", "/ekonomi-haberleri", "/hakkimizda", "/iletisim", "/gizlilik-politikasi", "/kvkk", "/cerez-politikasi", "/yasal-uyari"];
  const news = await getPublishedNews();
  return [
    ...fixed.map((p) => ({ url: u(p), lastModified: now, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.8 })),
    ...CALCULATORS.map((c) => ({ url: u(`/${c.slug}`), lastModified: now, changeFrequency: "monthly" as const, priority: c.popular ? 0.9 : 0.7 })),
    ...GUIDES.map((g) => ({ url: u(`/vergi-rehberi/${g.slug}`), lastModified: new Date(g.updatedAt), changeFrequency: "monthly" as const, priority: 0.6 })),
    ...news.map((n) => ({ url: u(`/haberler/${n.slug}`), lastModified: new Date(n.updatedAt ?? n.publishedAt), changeFrequency: "never" as const, priority: 0.5 })),
  ];
}
