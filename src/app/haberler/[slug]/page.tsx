import { notFound } from "next/navigation";
import { NewsArticleView } from "@/components/views/pages";
import { buildMeta } from "@/lib/seo/meta";
import { getNewsBySlug, getPublishedNews } from "@/server/repo";
export const dynamicParams = false;
export async function generateStaticParams() {
  return (await getPublishedNews()).map((a) => ({ slug: a.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const a = await getNewsBySlug((await params).slug);
  return a ? buildMeta({ title: a.title, description: a.summary, path: `/haberler/${a.slug}`, type: "article", publishedTime: a.publishedAt }) : {};
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const a = await getNewsBySlug((await params).slug);
  if (!a) notFound();
  const all = await getPublishedNews();
  return <NewsArticleView a={a} related={all.filter((x) => x.slug !== a.slug).slice(0, 4)} />;
}
