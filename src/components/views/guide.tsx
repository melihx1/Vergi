import Link from "next/link";
import { ExternalLink } from "lucide-react";
import type { TaxGuide } from "@/data/content/guides";
import { calcBySlug } from "@/lib/registry";
import type { NewsArticle } from "@/lib/news";
import { SITE } from "@/lib/site";
import { CalcIcon } from "../icons";
import type { ParamsMap } from "../calculators/shared";
import { JsonLd, PageHeader, Prose } from "./common";
import { RateWidgetView } from "./rates";

export function GuideView({ guide, params, news }: { guide: TaxGuide; params: ParamsMap; news: NewsArticle[] }) {
  const toc = [...guide.sections.map((s) => ({ id: s.id, title: s.title })), { id: "oranlar", title: "Güncel oranlar ve geçmiş yıllar" }, { id: "odeme", title: "Ödeme tarihleri" }, { id: "dayanak", title: "Yasal dayanak" }];
  const relatedNews = news.filter((n) => n.bodyHtml.toLowerCase().includes(guide.title.split(" ")[0].toLowerCase())).slice(0, 3);
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Article", headline: `${guide.title} rehberi`, description: guide.summary, dateModified: guide.updatedAt, inLanguage: "tr-TR", publisher: { "@type": "Organization", name: SITE.name }, mainEntityOfPage: `${SITE.url}/vergi-rehberi/${guide.slug}` }} />
      <PageHeader eyebrow={guide.category} title={`${guide.title} rehberi`} lead={guide.summary} crumbs={[{ href: "/guncel-vergi-oranlari", label: "Vergi oranları" }, { href: `/vergi-rehberi/${guide.slug}`, label: guide.title }]}>
        <div className="mt-3 text-xs text-muted-foreground">Son güncelleme: {new Date(guide.updatedAt).toLocaleDateString("tr-TR")}</div>
      </PageHeader>
      <div className="container grid gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_300px]">
        <article className="min-w-0">
          {guide.sections.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-24">
              <h2 className="mb-2 mt-8 text-xl font-semibold tracking-tight first:mt-0">{s.title}</h2>
              <Prose html={s.html} />
            </section>
          ))}
          <section id="oranlar" className="scroll-mt-24">
            <h2 className="mb-4 mt-10 text-xl font-semibold tracking-tight">Güncel oranlar ve geçmiş yıllar</h2>
            <RateWidgetView kind={guide.rateWidget} params={params} />
          </section>
          <section id="odeme" className="scroll-mt-24">
            <h2 className="mb-2 mt-10 text-xl font-semibold tracking-tight">Ödeme tarihleri</h2>
            <p className="text-[15px] leading-7 text-foreground/90">{guide.payment} <Link href="/vergi-takvimi-2027" className="text-accent underline">Vergi takvimine</Link> bakın.</p>
          </section>
          <section id="dayanak" className="scroll-mt-24">
            <h2 className="mb-2 mt-10 text-xl font-semibold tracking-tight">Yasal dayanak</h2>
            <ul className="space-y-2">
              {guide.legalBasis.map((l) => <li key={l.url}><a href={l.url} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline">{l.title} <ExternalLink className="h-3.5 w-3.5" /></a></li>)}
            </ul>
          </section>
        </article>
        <aside className="space-y-4">
          <nav aria-label="İçindekiler" className="card p-5">
            <div className="mb-2 text-sm font-semibold">İçindekiler</div>
            <ul className="space-y-1 text-sm">{toc.map((t) => <li key={t.id}><a data-anchor className="text-muted-foreground hover:text-foreground" href={`#${t.id}`}>{t.title}</a></li>)}</ul>
          </nav>
          <div className="card p-5">
            <div className="mb-2 text-sm font-semibold">Hesaplama araçları</div>
            {guide.calculators.map((s) => { const c = calcBySlug(s); return c ? <Link key={s} href={`/${s}`} className="flex items-center gap-3 rounded-md p-2 text-sm hover:bg-muted"><CalcIcon name={c.icon} className="h-4 w-4 text-accent" />{c.name}</Link> : null; })}
          </div>
          {relatedNews.length > 0 && (
            <div className="card p-5">
              <div className="mb-2 text-sm font-semibold">İlgili haberler</div>
              {relatedNews.map((n) => <Link key={n.slug} href={`/haberler/${n.slug}`} className="block border-t py-2 text-sm first:border-0 hover:text-accent">{n.title}</Link>)}
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
