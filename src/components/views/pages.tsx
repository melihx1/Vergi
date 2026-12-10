import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { CALCULATORS, CATEGORY_LABEL, type CalcCategory } from "@/lib/registry";
import { CALENDAR_2027 } from "@/data/content/calendar";
import { NEWS_CATEGORIES, suggestInternalLinks, type NewsArticle } from "@/lib/news";
import { SITE } from "@/lib/site";
import { fmtDate } from "@/lib/utils";
import { CalcIcon } from "../icons";
import { AdSlot } from "../ads";
import { Badge, Notice } from "../ui/primitives";
import { JsonLd, PageHeader, Prose } from "./common";
import { NewsCard } from "./news-card";

export function CalculatorsHubView() {
  const cats = Object.keys(CATEGORY_LABEL) as CalcCategory[];
  return (
    <>
      <PageHeader eyebrow="Hesaplama merkezi" title="Vergi hesaplama araçları" lead={`${CALCULATORS.length} ücretsiz araçla maaş, gelir vergisi, MTV, KDV, emlak vergisi ve harçları hesaplayın. Her araç kullandığı vergi yılını ve yasal dayanağını gösterir.`} crumbs={[{ href: "/vergi-hesaplama", label: "Hesaplama araçları" }]} />
      <div className="container space-y-12 py-10">
        {cats.map((c) => (
          <section key={c}>
            <h2 className="mb-4 text-lg font-semibold">{CATEGORY_LABEL[c]}</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {CALCULATORS.filter((x) => x.category === c).map((x) => (
                <Link key={x.slug} href={`/${x.slug}`} className="card group flex items-start gap-4 p-5 transition hover:shadow-lift">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent"><CalcIcon name={x.icon} className="h-5 w-5" /></span>
                  <span className="min-w-0">
                    <span className="flex items-center gap-2 font-semibold group-hover:text-accent">{x.name}{x.status === "beta" && <Badge tone="amber">Beta</Badge>}</span>
                    <span className="mt-0.5 block text-sm text-muted-foreground">{x.short}</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}

export function CalendarView() {
  const byMonth = new Map<string, typeof CALENDAR_2027>();
  for (const it of CALENDAR_2027) {
    const k = it.date.slice(0, 7);
    byMonth.set(k, [...(byMonth.get(k) ?? []), it]);
  }
  return (
    <>
      <PageHeader eyebrow="2027" title="Vergi takvimi" lead="Beyanname, ödeme ve taksit son günleri. Son gün resmî tatile veya hafta sonuna denk gelirse izleyen ilk iş gününe kayar (VUK md. 18)." crumbs={[{ href: "/vergi-takvimi-2027", label: "Vergi takvimi" }]} />
      <div className="container grid gap-8 py-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-8">
          {[...byMonth.entries()].map(([m, items]) => (
            <section key={m}>
              <h2 className="mb-3 text-lg font-semibold capitalize">{new Date(m + "-01").toLocaleDateString("tr-TR", { month: "long", year: "numeric" })}</h2>
              <div className="divide-y rounded-lg border bg-surface">
                {items.map((it) => (
                  <div key={it.title + it.date} className="flex items-center gap-4 p-4">
                    <div className="w-14 shrink-0 rounded-md border bg-muted/50 py-1.5 text-center">
                      <div className="text-lg font-semibold leading-none tnum">{Number(it.date.slice(8))}</div>
                      <div className="mt-0.5 text-[10px] uppercase text-muted-foreground">{new Date(it.date).toLocaleDateString("tr-TR", { weekday: "short" })}</div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-medium">{it.title}</div>
                      <div className="mt-0.5 flex flex-wrap gap-2 text-xs text-muted-foreground"><Badge tone={it.kind === "taksit" ? "blue" : "neutral"}>{it.kind === "taksit" ? "Taksit" : "Beyan / ödeme"}</Badge>{it.tax}{it.recurring && ` · ${it.recurring}`}</div>
                    </div>
                    {it.href && <Link href={it.href} className="hidden text-sm font-medium text-accent hover:underline sm:block">Hesapla</Link>}
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
        <aside className="space-y-4">
          <div className="card p-5 text-sm leading-6">
            <div className="mb-2 font-semibold">Her ay tekrarlayanlar</div>
            <ul className="space-y-2 text-muted-foreground">
              <li><strong className="text-foreground">26'sı:</strong> Muhtasar ve prim hizmet beyannamesi, ücret stopajı ve damga vergisi ödemesi</li>
              <li><strong className="text-foreground">28'i:</strong> KDV beyannamesi ve ödemesi</li>
            </ul>
          </div>
          <Notice tone="info">Takvim genel bilgilendirme amaçlıdır. Gelir İdaresi Başkanlığı'nın ilan ettiği süre uzatımları ayrıca takip edilmelidir.</Notice>
        </aside>
      </div>
    </>
  );
}

export function NewsListView({ news, category }: { news: NewsArticle[]; category?: string }) {
  const list = category ? news.filter((n) => n.category === category) : news;
  const cats = NEWS_CATEGORIES.filter((c) => news.some((n) => n.category === c));
  return (
    <>
      <PageHeader eyebrow="Ekonomi gündemi" title="Ekonomi haberleri" lead="Vergi düzenlemeleri, enflasyon, Merkez Bankası kararları, asgari ücret ve piyasalar. Her haber birden fazla kaynaktan doğrulanır ve kaynaklarıyla birlikte yayımlanır." crumbs={[{ href: "/ekonomi-haberleri", label: "Ekonomi haberleri" }]}>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href="/ekonomi-haberleri" className={`rounded-full border px-3 py-1 text-xs font-medium ${!category ? "border-accent bg-accent/10 text-accent" : "hover:bg-muted"}`}>Tümü</Link>
          {cats.map((c) => <span key={c} className={`rounded-full border px-3 py-1 text-xs font-medium ${category === c ? "border-accent bg-accent/10 text-accent" : "text-muted-foreground"}`}>{c}</span>)}
        </div>
      </PageHeader>
      <div className="container py-10">
        <AdSlot name="liste" className="mb-8" />
        {list.length ? <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{list.map((a, i) => <NewsCard key={a.slug} a={a} featured={i === 0} />)}</div> : <p className="text-muted-foreground">Bu kategoride henüz haber yok.</p>}
      </div>
    </>
  );
}

export function NewsArticleView({ a, related }: { a: NewsArticle; related: NewsArticle[] }) {
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "NewsArticle", headline: a.title, description: a.summary, datePublished: a.publishedAt, dateModified: a.updatedAt ?? a.publishedAt, inLanguage: "tr-TR", author: { "@type": "Organization", name: SITE.name }, publisher: { "@type": "Organization", name: SITE.name }, mainEntityOfPage: `${SITE.url}/haberler/${a.slug}` }} />
      <PageHeader eyebrow={a.category} title={a.title} lead={a.summary} crumbs={[{ href: "/ekonomi-haberleri", label: "Ekonomi haberleri" }, { href: `/haberler/${a.slug}`, label: a.title.slice(0, 48) + (a.title.length > 48 ? "…" : "") }]}>
        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span>{fmtDate(a.publishedAt, true)}</span>
          {a.updatedAt && <span>· Güncelleme: {fmtDate(a.updatedAt, true)}</span>}
          <span>· {a.author}</span>
          {a.origin === "scheduled-task" && <Badge tone="blue">Otomatik derleme · editör kontrolünde</Badge>}
        </div>
      </PageHeader>
      <div className="container grid gap-10 py-10 lg:grid-cols-[minmax(0,720px)_1fr]">
        <article>
          <Prose html={a.bodyHtml} className="text-[16px] leading-8" />
          {(() => {
            const links = suggestInternalLinks(`${a.title} ${a.summary} ${a.bodyHtml}`, 4);
            if (!links.length) return null;
            return (
              <section className="mt-10 rounded-lg border border-accent/20 bg-accent/5 p-5">
                <h2 className="text-sm font-semibold">İlgili hesaplama araçları</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {links.map((l) => (
                    <Link key={l.href} href={l.href} className="inline-flex items-center gap-1 rounded-full border bg-surface px-3 py-1.5 text-sm font-medium transition hover:border-accent hover:text-accent">
                      {l.anchor} <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  ))}
                </div>
              </section>
            );
          })()}
          <AdSlot name="icerik" className="mt-10" />
          <section className="mt-10 rounded-lg border bg-muted/30 p-5">
            <h2 className="text-sm font-semibold">Kaynaklar</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {a.sources.map((s) => (
                <li key={s.url} className="flex items-start gap-2">
                  <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  <span><a href={s.url} target="_blank" rel="noopener noreferrer nofollow" className="font-medium hover:text-accent hover:underline">{s.title}</a>{s.date && <span className="text-muted-foreground"> · {new Date(s.date).toLocaleDateString("tr-TR")}</span>}</span>
                </li>
              ))}
            </ul>
          </section>
          <div className="mt-6 flex flex-wrap gap-2">{a.tags.map((t) => <Badge key={t}>#{t}</Badge>)}</div>
        </article>
        <aside className="space-y-3">
          <div className="text-sm font-semibold">Diğer haberler</div>
          {related.map((r) => (
            <Link key={r.slug} href={`/haberler/${r.slug}`} className="card block p-4 transition hover:shadow-lift">
              <div className="text-xs text-muted-foreground">{fmtDate(r.publishedAt)}</div>
              <div className="mt-1 text-sm font-medium leading-snug">{r.title}</div>
            </Link>
          ))}
          <Link href="/ekonomi-haberleri" className="inline-flex items-center gap-1 text-sm font-medium text-accent">Tüm haberler <ArrowRight className="h-4 w-4" /></Link>
        </aside>
      </div>
    </>
  );
}

export function LegalView() {
  return (
    <>
      <PageHeader title="Yasal uyarı ve kullanım koşulları" crumbs={[{ href: "/yasal-uyari", label: "Yasal uyarı" }]} />
      <div className="container py-10">
        <Prose className="max-w-3xl" html={`<p>${SITE.name} üzerinde yer alan hesaplama araçları, vergi oranları, tahminler ve haberler <strong>genel bilgilendirme</strong> amacı taşır. Sunulan sonuçlar resmî vergi tahakkuku, vergi idaresinin görüşü veya kişiye özel mali müşavirlik hizmeti değildir.</p>
<h2>Veri statüleri</h2><ul><li><strong>Resmî:</strong> Kanun, Cumhurbaşkanı kararı veya tebliğle belirlenmiş, yürürlükteki tutar ve oranlar.</li><li><strong>Doğrulama bekliyor:</strong> İkincil kaynaklardan derlenmiş, resmî metinle karşılaştırılması süren tutarlar.</li><li><strong>Tahmin:</strong> Kesinleşmemiş, senaryoya dayalı tahmini değerler.</li></ul>
<h2>Sorumluluk</h2><p>Mevzuat sık değişir. Kesin işlem yapmadan önce Gelir İdaresi Başkanlığı, ilgili belediye veya bir mali müşavirden teyit almanızı öneririz. Kaynağı ve yürürlük tarihi belli olmayan bilgiler kesin bilgi olarak yayımlanmaz.</p>
<h2>Gizlilik</h2><p>Hesaplamalar tarayıcınızda yapılır; girdiğiniz tutarlar sunucularımıza gönderilmez. “Kaydet” özelliği verileri yalnızca kendi cihazınızda saklar.</p>`} />
      </div>
    </>
  );
}

export function NotFoundView() {
  return (
    <div className="container grid min-h-[50vh] place-items-center py-20 text-center">
      <div>
        <div className="text-6xl font-semibold tracking-tight text-accent">404</div>
        <h1 className="mt-3 text-2xl font-semibold">Sayfa bulunamadı</h1>
        <p className="mt-2 text-muted-foreground">Aradığınız sayfa taşınmış veya kaldırılmış olabilir.</p>
        <Link href="/" className="mt-6 inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground">Ana sayfaya dön</Link>
      </div>
    </div>
  );
}

export function LegalDocView({ title, path, crumbLabel, html }: { title: string; path: string; crumbLabel: string; html: string }) {
  return (
    <>
      <PageHeader title={title} crumbs={[{ href: path, label: crumbLabel }]} />
      <div className="container py-10"><Prose className="max-w-3xl" html={html} /></div>
    </>
  );
}
