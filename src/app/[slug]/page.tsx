import { notFound } from "next/navigation";
import { CalculatorPageView } from "@/components/views/calculator-page";
import { FeedbackForm } from "@/components/feedback";
import { CALCULATORS, calcBySlug } from "@/lib/registry";
import { buildMeta } from "@/lib/seo/meta";
import { getParamsMap, getSeoOverride } from "@/server/repo";

export const revalidate = 600;
export const dynamicParams = false;
export function generateStaticParams() {
  return CALCULATORS.map((c) => ({ slug: c.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = calcBySlug(slug);
  if (!c) return {};
  return { ...buildMeta({ title: c.seoTitle, description: c.seoDescription, path: `/${c.slug}`, override: await getSeoOverride(`/${c.slug}`) }), keywords: c.keywords };
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = calcBySlug(slug);
  if (!c) notFound();
  return (
    <>
      <CalculatorPageView meta={c} params={await getParamsMap()} />
      <div className="container mt-10"><FeedbackForm page={`/${c.slug}`} /></div>
    </>
  );
}
