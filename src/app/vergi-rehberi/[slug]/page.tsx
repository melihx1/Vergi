import { notFound } from "next/navigation";
import { GuideView } from "@/components/views/guide";
import { GUIDES, guideBySlug } from "@/data/content/guides";
import { buildMeta } from "@/lib/seo/meta";
import { getParamsMap, getPublishedNews } from "@/server/repo";
export const revalidate = 600;
export const dynamicParams = false;
export function generateStaticParams() { return GUIDES.map((g) => ({ slug: g.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const g = guideBySlug((await params).slug);
  return g ? buildMeta({ title: `${g.title} Nedir, Nasıl Hesaplanır? 2026 Rehberi`, description: g.summary, path: `/vergi-rehberi/${g.slug}`, type: "article" }) : {};
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const g = guideBySlug((await params).slug);
  if (!g) notFound();
  const [p, news] = await Promise.all([getParamsMap(), getPublishedNews()]);
  return <GuideView guide={g} params={p} news={news} />;
}
