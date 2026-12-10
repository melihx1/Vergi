import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { CalculatorMeta } from "@/lib/registry";
import { CALCULATORS } from "@/lib/registry";
import { guideBySlug } from "@/data/content/guides";
import { SITE } from "@/lib/site";
import { CalculatorWidget } from "../calculators";
import type { ParamsMap } from "../calculators/shared";
import { CalcIcon } from "../icons";
import { AdSlot } from "../ads";
import { Badge } from "../ui/primitives";
import { Faq, JsonLd, PageHeader, Prose } from "./common";

export function CalculatorPageView({ meta, params }: { meta: CalculatorMeta; params: ParamsMap }) {
  const guide = meta.guide ? guideBySlug(meta.guide) : undefined;
  const related = CALCULATORS.filter((c) => c.slug !== meta.slug && (c.category === meta.category || c.guide === meta.guide)).slice(0, 4);
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org", "@type": "WebApplication", name: meta.seoTitle, url: `${SITE.url}/${meta.slug}`,
          applicationCategory: "FinanceApplication", operatingSystem: "Web", inLanguage: "tr-TR", description: meta.seoDescription,
          offers: { "@type": "Offer", price: "0", priceCurrency: "TRY" },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org", "@type": "HowTo", inLanguage: "tr-TR",
          name: `${meta.name} nasıl yapılır?`,
          description: `${meta.name} aracıyla birkaç adımda sonuç alın.`,
          totalTime: "PT1M",
          step: [
            { "@type": "HowToStep", position: 1, name: "Bilgileri girin", text: `${meta.name} aracına ilgili tutar ve bilgileri girin.`, url: `${SITE.url}/${meta.slug}#arac` },
            { "@type": "HowToStep", position: 2, name: "Hesaplayın", text: "Değerler girildiğinde sonuç anında, otomatik hesaplanır.", url: `${SITE.url}/${meta.slug}#arac` },
            { "@type": "HowToStep", position: 3, name: "Dökümü inceleyin", text: "Vergi, kesinti ve net tutar dökümünü ekranda görün.", url: `${SITE.url}/${meta.slug}#arac` },
          ],
        }}
      />
      <div className="print-hide">
        <PageHeader
          crumbs={[{ href: "/vergi-hesaplama", label: "Hesaplama araçları" }, { href: `/${meta.slug}`, label: meta.name }]}
          title={meta.seoTitle.split(" – ")[0]}
          lead={meta.seoDescription}
        >
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Badge tone="green">Ücretsiz · üyelik gerektirmez</Badge>
            {meta.status === "beta" && <Badge tone="amber">Beta — bazı veriler doğrulama bekliyor</Badge>}
            <Badge>Son kontrol: 10 Aralık 2026</Badge>
          </div>
        </PageHeader>
      </div>
      <div className="container py-8">
        {/* Yalnız PDF/baskıda görünen üst başlık */}
        <div className="print-only" style={{ marginBottom: 8, borderBottom: "1px solid #ddd", paddingBottom: 6 }}>
          <div style={{ fontSize: 15, fontWeight: 700 }}>{meta.name}</div>
          <div style={{ fontSize: 10, color: "#555" }}>Güncel Vergiler · guncelvergiler.com</div>
        </div>
        <div id="arac"><CalculatorWidget slug={meta.slug} params={params} /></div>
        {/* Yalnız PDF/baskıda görünen marka ve yasal not */}
        <div className="print-only" style={{ marginTop: 10, borderTop: "1px solid #ddd", paddingTop: 6, fontSize: 9, color: "#444" }}>
          <div style={{ fontWeight: 600, color: "#111" }}>guncelvergiler.com — ücretsiz vergi ve harç hesaplama araçları</div>
          <div style={{ marginTop: 2 }}>Bu hesaplama bilgilendirme amaçlıdır; resmî vergi tahakkuku yerine geçmez. Kesin işlem için Gelir İdaresi Başkanlığı'na veya bir mali müşavire danışın.</div>
        </div>
        <AdSlot name="icerik" className="mt-10 print-hide" />
        <div className="mt-14 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] print-hide">
          <article>
            <Prose html={meta.body} />
            {meta.faq.length > 0 && (
              <section className="mt-10">
                <h2 className="mb-4 text-xl font-semibold tracking-tight">Sık sorulan sorular</h2>
                <Faq items={meta.faq} />
              </section>
            )}
          </article>
          <aside className="space-y-4">
            {guide && (
              <Link href={`/vergi-rehberi/${guide.slug}`} className="card block p-5 transition hover:shadow-lift">
                <div className="eyebrow">Vergi rehberi</div>
                <div className="mt-2 flex items-center justify-between font-semibold">{guide.title} <ArrowUpRight className="h-4 w-4 text-muted-foreground" /></div>
                <p className="mt-1 text-sm text-muted-foreground">{guide.summary}</p>
              </Link>
            )}
            <div className="card p-5">
              <div className="mb-3 text-sm font-semibold">İlgili araçlar</div>
              <ul className="space-y-1">
                {related.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/${c.slug}`} className="flex items-center gap-3 rounded-md p-2 text-sm hover:bg-muted">
                      <CalcIcon name={c.icon} className="h-4 w-4 text-accent" /> {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <AdSlot name="alt" />
          </aside>
        </div>
      </div>
    </>
  );
}
