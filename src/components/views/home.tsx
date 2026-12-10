import Link from "next/link";
import { ArrowRight, BadgeCheck, CalendarDays, FileClock, ShieldCheck } from "lucide-react";
import { CALCULATORS } from "@/lib/registry";
import { GUIDES } from "@/data/content/guides";
import { FORECAST, forecastCards } from "@/lib/forecast";
import type { NewsArticle } from "@/lib/news";
import { fmtPermille, fmtTL, fmtTL0, pc } from "@/lib/utils";
import { calculateSalary } from "@/lib/calc";
import { CalcIcon } from "../icons";
import { SearchBox } from "../layout/search";
import type { ParamsMap } from "../calculators/shared";
import { StatusBadge } from "../ui/primitives";
import { Faq, SectionTitle } from "./common";
import { MarketWidget } from "../market-widget";
import { ForecastCardView } from "./forecast-card";
import { NewsCard } from "./news-card";

const HOME_FAQ = [
  { q: "Hesaplama sonuçları resmî midir?", a: "Hayır. Sonuçlar yürürlükteki mevzuata göre yapılan bilgilendirme amaçlı hesaplamalardır; resmî tahakkuk veya mali müşavirlik hizmeti yerine geçmez." },
  { q: "Veriler nereden alınıyor?", a: "Gelir İdaresi Başkanlığı, Resmî Gazete, Mevzuat Bilgi Sistemi, TÜİK ve TCMB birincil kaynaklarımızdır. Her tutarın yanında dayanağı ve doğrulama durumu gösterilir." },
  { q: "“Doğrulama bekliyor” rozeti ne anlama geliyor?", a: "İkincil kaynaklardan derlenen ve henüz resmî metinle karşılaştırılmamış tutarları ifade eder. Bu tutarlar editör onayından sonra “Resmî” statüsüne geçer." },
  { q: "2027 tahminleri nasıl hesaplanıyor?", a: "İlan edilen %27,83 yeniden değerleme oranı, geçmiş yıllardaki Cumhurbaşkanı kararları ve ilgili kanun hükümleri esas alınarak düşük, orta ve yüksek senaryolar oluşturulur." },
  { q: "Üye olmam gerekiyor mu?", a: "Hayır. Tüm hesaplama araçları ücretsizdir ve üyelik gerektirmez. Hesaplamalarınızı bu cihazda kaydedebilir, bağlantı ile paylaşabilir veya PDF olarak indirebilirsiniz." },
];

export function HomeView({ params, news }: { params: ParamsMap; news: NewsArticle[] }) {
  const p = params[FORECAST.baseYear];
  const popular = CALCULATORS.filter((c) => c.popular);
  const others = CALCULATORS.filter((c) => !c.popular).slice(0, 6);
  const cards = forecastCards(p).filter((c) => ["mtv-1300", "pasaport-1 yıl", "ehliyet-B", "imei"].includes(c.id));
  const wage = p.incomeTax.value.wage;
  const demo = calculateSalary(p, { monthlyGross: 100000 }).months[0];
  const updates = [
    { title: "2027 yeniden değerleme oranı %27,83", date: FORECAST.revaluationRate.source.date!, src: FORECAST.revaluationRate.source.title, href: "/2027-vergi-artislari" },
    { title: `${p.year} gelir vergisi tarifesi`, date: p.incomeTax.source?.date ?? "", src: p.incomeTax.source?.title ?? "", href: "/gelir-vergisi-hesaplama-2027" },
    { title: `${p.year} MTV ve harçlarda %${(p.feeIncreaseRate.value * 100).toLocaleString("tr-TR")} artış`, date: p.feeIncreaseRate.source?.date ?? "", src: p.feeIncreaseRate.source?.title ?? "", href: "/mtv-hesaplama-2027" },
    { title: `${p.year} asgari ücret ve bordro parametreleri`, date: p.payroll.source?.date ?? "", src: p.payroll.source?.title ?? "", href: "/maas-hesaplama-2027" },
  ];
  return (
    <>
      {/* 1. Karşılama */}
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <div className="grid-bg absolute inset-0 opacity-[.07]" />
        <div className="absolute -left-40 -top-40 h-[480px] w-[480px] rounded-full bg-emerald-500/20 blur-[120px]" />
        <div className="absolute -right-32 top-20 h-[420px] w-[420px] rounded-full bg-sky-500/10 blur-[120px]" />
        <div className="container relative grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.25fr_1fr] lg:py-24">
          <div className="animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-white/80">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> {p.year} tarifeleri güncel · {FORECAST.targetYear} tahminleri yayında
            </div>
            <h1 className="h-display mt-5 text-white">Vergileri anlaşılır kılan<br className="hidden sm:block" /> <span className="bg-gradient-to-r from-emerald-300 to-emerald-500 bg-clip-text text-transparent">hesaplama platformu.</span></h1>
            <p className="mt-5 max-w-xl text-[16.5px] leading-7 text-white/70">Maaşınızdan aracınızın MTV'sine, kira gelirinizden tapu harcına kadar Türkiye'deki vergileri saniyeler içinde, kaynağıyla birlikte hesaplayın.</p>
            <div className="mt-8 max-w-xl text-foreground"><SearchBox /></div>
            <div className="mt-4 flex flex-wrap gap-2">
              {popular.slice(0, 5).map((c) => (
                <Link key={c.slug} href={`/${c.slug}`} className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/80 transition hover:border-emerald-400/60 hover:text-white">{c.name}</Link>
              ))}
            </div>
          </div>
          <div className="relative animate-fade-up [animation-delay:120ms]">
            <div className="rounded-xl border border-white/10 bg-white/[.04] p-5 shadow-2xl backdrop-blur">
              <div className="flex items-center justify-between text-xs text-white/60"><span>{p.year} temel göstergeler</span><span className="flex items-center gap-1"><BadgeCheck className="h-3.5 w-3.5 text-emerald-400" /> Kaynaklı</span></div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-white/[.06] p-4"><div className="text-[11px] text-white/55">Net asgari ücret</div><div className="mt-1 text-xl font-semibold tnum">{fmtTL(p.payroll.value.minWageNet)}</div></div>
                <div className="rounded-lg bg-white/[.06] p-4"><div className="text-[11px] text-white/55">{FORECAST.targetYear} yeniden değerleme</div><div className="mt-1 text-xl font-semibold tnum text-emerald-300">%{(FORECAST.revaluationRate.value * 100).toLocaleString("tr-TR")}</div></div>
              </div>
              <div className="mt-4 rounded-lg bg-white/[.06] p-4">
                <div className="mb-3 flex items-center justify-between text-[11px] text-white/55"><span>Ücret gelirleri vergi tarifesi</span><span>{p.year}</span></div>
                <div className="space-y-2">
                  {wage.map((b, i) => (
                    <div key={i} className="flex items-center gap-3 text-xs">
                      <span className="w-9 font-semibold tnum">%{pc(b.rate)}</span>
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-600" style={{ width: `${20 + i * 20}%` }} /></div>
                      <span className="w-36 whitespace-nowrap text-right tnum text-white/60">{b.upTo ? `${fmtTL0(b.upTo)}'ye kadar` : "üzeri"}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2.5 Piyasa şeridi: döviz / altın / faiz */}
      <section className="container py-6">
        <MarketWidget />
      </section>

      {/* 3. En çok kullanılan araçlar */}
      <section className="container py-16 sm:py-20">
        <SectionTitle eyebrow="Hesaplama merkezi" title="En çok kullanılan araçlar" action={{ href: "/vergi-hesaplama", label: `Tüm ${CALCULATORS.length} araç` }} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {popular.map((c, i) => (
            <Link key={c.slug} href={`/${c.slug}`} className={`card group relative overflow-hidden p-6 transition hover:-translate-y-0.5 hover:shadow-lift flex flex-col ${i === 0 ? "lg:bg-gradient-to-br lg:from-surface lg:to-accent/[.06]" : ""}`}>
              <span className="grid h-11 w-11 place-items-center rounded-lg bg-accent/10 text-accent ring-1 ring-accent/15"><CalcIcon name={c.icon} className="h-5 w-5" /></span>
              <h3 className="mt-4 text-[17px] font-semibold tracking-tight">{c.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{c.short}</p>
              {i === 0 && (
                <div className="mt-4 space-y-1.5 rounded-md border bg-surface p-3 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">Brüt</span><span className="tnum">{fmtTL(demo.gross)}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Kesintiler</span><span className="tnum">− {fmtTL(demo.totalDeductions)}</span></div>
                  <div className="flex justify-between border-t pt-2 font-semibold"><span>Net (Ocak {p.year})</span><span className="tnum text-accent">{fmtTL(demo.net)}</span></div>
                </div>
              )}
              <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-medium text-accent">Hesapla <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" /></span>
            </Link>
          ))}
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((c) => (
            <Link key={c.slug} href={`/${c.slug}`} className="flex items-center gap-3 rounded-md border bg-surface px-4 py-3 text-sm font-medium transition hover:border-accent/40 hover:bg-accent/[.03]">
              <CalcIcon name={c.icon} className="h-4 w-4 text-accent" /> {c.name}
              <ArrowRight className="ml-auto h-4 w-4 text-muted-foreground" />
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Güncel vergi oranları */}
      <section className="border-y bg-surface">
        <div className="container py-16 sm:py-20">
          <SectionTitle eyebrow={`${p.year} yürürlükteki`} title="Güncel vergi oranları" action={{ href: "/guncel-vergi-oranlari", label: "Tüm oranlar" }} />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[
              { t: "Gelir vergisi", v: "%15 – %40", s: "5 dilimli artan oranlı tarife", h: "/vergi-rehberi/gelir-vergisi", st: p.incomeTax.status },
              { t: "KDV", v: p.vat.value.rates.map((r) => `%${pc(r)}`).join(" · "), s: `Genel oran %${pc(p.vat.value.general)}`, h: "/vergi-rehberi/katma-deger-vergisi", st: p.vat.status },
              { t: "Kurumlar vergisi", v: `%${pc(p.corporate.value.standard)}`, s: `Finans sektörü %${pc(p.corporate.value.financial)} · asgari %${(p.corporate.value.minimumRate ?? 0) * 100}`, h: "/vergi-rehberi/kurumlar-vergisi", st: p.corporate.status },
              { t: "Emlak vergisi (konut)", v: fmtPermille(p.property.value.rates.konut.normal), s: `Büyükşehirde ${fmtPermille(p.property.value.rates.konut.metropolitan)}`, h: "/vergi-rehberi/emlak-vergisi", st: p.property.status },
              { t: "Damga vergisi (sözleşme)", v: fmtPermille(p.stamp.value.contractRate), s: `Kira sözleşmesi ${fmtPermille(p.stamp.value.leaseRate)}`, h: "/vergi-rehberi/damga-vergisi", st: p.stamp.status },
              { t: "Tapu harcı", v: "%2 + %2", s: "Alıcı ve satıcı ayrı ayrı", h: "/tapu-harci-hesaplama-2027", st: p.deed.status },
              { t: "Kira geliri istisnası", v: fmtTL0(p.rent.value.residentialExemption), s: "Konut kira geliri", h: "/kira-geliri-vergisi-hesaplama-2027", st: p.rent.status },
              { t: "IMEI kayıt harcı", v: fmtTL0(p.imei.value), s: "Yurt dışından getirilen telefon", h: "/telefon-imei-kayit-harci-2027", st: p.imei.status },
            ].map((x) => (
              <Link key={x.t} href={x.h} className="rounded-lg border bg-background p-5 transition hover:border-accent/40">
                <div className="flex items-start justify-between gap-2"><span className="text-sm text-muted-foreground">{x.t}</span><StatusBadge status={x.st} /></div>
                <div className="mt-2 text-2xl font-semibold tracking-tight tnum">{x.v}</div>
                <div className="mt-1 text-xs text-muted-foreground">{x.s}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. 2027 tahminleri */}
      <section className="container py-16 sm:py-20">
        <SectionTitle eyebrow="Tahmin merkezi" title={`${FORECAST.targetYear}'de vergiler ne kadar artacak?`} lead={`Yeniden değerleme oranı %${(FORECAST.revaluationRate.value * 100).toLocaleString("tr-TR")} olarak ilan edildi. Aşağıdaki değerler bu oranın tamamı uygulanırsa oluşacak tahmini üst sınırdır; kesin tutarlar Aralık sonunda açıklanır. Farklı senaryolar için tahmin sayfasına bakın.`} action={{ href: "/2027-vergi-artislari", label: "Tüm tahminler ve senaryolar" }} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{cards.map((c) => <ForecastCardView key={c.id} card={c} compact />)}</div>
      </section>

      {/* 6. Haberler */}
      <section className="border-y bg-muted/40">
        <div className="container py-16 sm:py-20">
          <SectionTitle eyebrow="Ekonomi gündemi" title="Güncel ekonomi haberleri" action={{ href: "/ekonomi-haberleri", label: "Tüm haberler" }} />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">{news.slice(0, 3).map((a, i) => <NewsCard key={a.slug} a={a} featured={i === 0} />)}</div>
        </div>
      </section>

      {/* 7-8. Rehberler + mevzuat */}
      <section className="container grid gap-10 py-16 sm:py-20 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <SectionTitle eyebrow="Sade Türkçe" title="Popüler vergi rehberleri" />
          <div className="grid gap-3 sm:grid-cols-2">
            {GUIDES.slice(0, 6).map((g) => (
              <Link key={g.slug} href={`/vergi-rehberi/${g.slug}`} className="card group p-5 transition hover:shadow-lift">
                <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{g.category}</div>
                <h3 className="mt-1 font-semibold group-hover:text-accent">{g.title}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{g.summary}</p>
              </Link>
            ))}
          </div>
        </div>
        <div>
          <SectionTitle eyebrow="Mevzuat takibi" title="Son güncellemeler" />
          <ol className="relative space-y-5 border-l pl-6">
            {updates.map((u) => (
              <li key={u.title} className="relative">
                <span className="absolute -left-[31px] top-1 grid h-4 w-4 place-items-center rounded-full border-2 border-background bg-accent" />
                <Link href={u.href} className="font-medium hover:text-accent">{u.title}</Link>
                <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground"><FileClock className="h-3.5 w-3.5" /> {u.date && new Date(u.date).toLocaleDateString("tr-TR")} · {u.src}</div>
              </li>
            ))}
          </ol>
          <Link href="/vergi-takvimi-2027" className="mt-8 flex items-center gap-4 rounded-lg border bg-surface p-5 transition hover:border-accent/40">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-primary text-primary-foreground"><CalendarDays className="h-5 w-5" /></span>
            <span><span className="block font-semibold">{FORECAST.targetYear} vergi takvimi</span><span className="text-sm text-muted-foreground">Beyan ve ödeme tarihlerini kaçırmayın</span></span>
            <ArrowRight className="ml-auto h-4 w-4 text-muted-foreground" />
          </Link>
        </div>
      </section>

      {/* 9. SSS */}
      <section className="container pb-4">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <div className="eyebrow mb-2">Sık sorulan sorular</div>
            <h2 className="h-section">Platform hakkında</h2>
            <p className="mt-3 text-[15px] text-muted-foreground">Doğruluk ilkemiz: kaynağı belli olmayan veya doğrulanmamış bir tutarı kesin sonuç gibi göstermeyiz.</p>
            <div className="mt-6 flex items-center gap-3 rounded-lg border bg-surface p-4 text-sm"><ShieldCheck className="h-5 w-5 text-accent" /> Her tutarın yanında dayanak ve doğrulama durumu</div>
          </div>
          <Faq items={HOME_FAQ} />
        </div>
      </section>
    </>
  );
}
