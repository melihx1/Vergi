import * as React from "react";
import { createRoot } from "react-dom/client";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { HomeView } from "@/components/views/home";
import { CalculatorPageView } from "@/components/views/calculator-page";
import { GuideView } from "@/components/views/guide";
import { RatesOverview } from "@/components/views/rates";
import { CompareView, ForecastView } from "@/components/views/forecast";
import { CalculatorsHubView, CalendarView, LegalDocView, LegalView, NewsArticleView, NewsListView, NotFoundView } from "@/components/views/pages";
import { LEGAL_DOCS } from "@/data/legal";
import { HistoryView } from "@/components/views/history";
import { PageHeader } from "@/components/views/common";
import { calcBySlug } from "@/lib/registry";
import { guideBySlug } from "@/data/content/guides";
import { SEED_PARAMS } from "@/lib/params";
import { FORECAST } from "@/lib/forecast";
import { SITE } from "@/lib/site";
import type { NewsArticle } from "@/lib/news";
import newsData from "@/data/news.generated.json";
import { currentPath, navigate } from "./shims/route";

(window as unknown as { __PREVIEW__: boolean }).__PREVIEW__ = true;
const news = (newsData as NewsArticle[]).filter((n) => n.status === "published");
const params = SEED_PARAMS;

function route(path: string): { title: string; el: React.ReactNode } {
  const seg = path.split("/").filter(Boolean);
  if (!seg.length) return { title: `${SITE.name} – ${SITE.tagline}`, el: <HomeView params={params} news={news} /> };
  const [a, b] = seg;
  const calc = calcBySlug(a);
  if (calc && !b) return { title: calc.seoTitle, el: <CalculatorPageView meta={calc} params={params} /> };
  switch (a) {
    case "vergi-hesaplama": return { title: "Vergi Hesaplama Araçları", el: <CalculatorsHubView /> };
    case "guncel-vergi-oranlari":
      return { title: "Güncel Vergi Oranları 2026", el: <><PageHeader eyebrow={`${FORECAST.baseYear} yürürlükteki`} title="Güncel vergi oranları ve tutarları" lead="Gelir vergisi dilimleri, KDV, kurumlar vergisi, MTV, emlak vergisi, harçlar ve damga vergisi. Her tutarın dayanağı ve doğrulama durumu yanında gösterilir." crumbs={[{ href: "/guncel-vergi-oranlari", label: "Vergi oranları" }]} /><div className="container py-10"><RatesOverview params={params} /></div></> };
    case "vergi-rehberi": {
      const g = b && guideBySlug(b);
      if (g) return { title: `${g.title} Rehberi`, el: <GuideView guide={g} params={params} news={news} /> };
      break;
    }
    case "2027-vergi-artislari":
      return { title: "2027 Vergi Artışları ve Tahminler", el: <><PageHeader eyebrow="Tahmin merkezi" title="2027 vergi ve harç artışları" lead="Yeniden değerleme oranı %27,83 olarak ilan edildi. MTV, pasaport, ehliyet, IMEI harcı ve gelir vergisi dilimleri için üç senaryolu tahminler. Tahminler kesinleşmiş tutar değildir." crumbs={[{ href: "/2027-vergi-artislari", label: "2027 tahminleri" }]} /><div className="container py-10"><ForecastView params={params} /></div></> };
    case "vergi-karsilastirma":
      return { title: "Yıllara Göre Vergi Karşılaştırma", el: <><PageHeader title="Yıllara göre vergi karşılaştırma" lead="2024, 2025, 2026 ve 2027 (tahmin) tutarlarını yan yana görün." crumbs={[{ href: "/vergi-karsilastirma", label: "Karşılaştırma" }]} /><div className="container py-10"><CompareView params={params} /></div></> };
    case "vergi-takvimi":
    case "vergi-takvimi-2027": return { title: "2027 Vergi Takvimi", el: <CalendarView /> };
    case "ekonomi-haberleri": return { title: "Ekonomi Haberleri", el: <NewsListView news={news} /> };
    case "haberler": {
      const n = news.find((x) => x.slug === b);
      if (n) return { title: n.title, el: <NewsArticleView a={n} related={news.filter((x) => x.slug !== n.slug).slice(0, 4)} /> };
      break;
    }
    case "hesaplama-gecmisi": return { title: "Hesaplama Geçmişim", el: <HistoryView /> };
    case "yasal-uyari": return { title: "Yasal Uyarı", el: <LegalView /> };
    case "hakkimizda": { const d = LEGAL_DOCS.hakkimizda; return { title: d.metaTitle, el: <LegalDocView title={d.title} path={d.path} crumbLabel={d.crumbLabel} html={d.html} /> }; }
    case "iletisim": { const d = LEGAL_DOCS.iletisim; return { title: d.metaTitle, el: <LegalDocView title={d.title} path={d.path} crumbLabel={d.crumbLabel} html={d.html} /> }; }
    case "gizlilik-politikasi": { const d = LEGAL_DOCS.gizlilik; return { title: d.metaTitle, el: <LegalDocView title={d.title} path={d.path} crumbLabel={d.crumbLabel} html={d.html} /> }; }
    case "cerez-politikasi": { const d = LEGAL_DOCS.cerez; return { title: d.metaTitle, el: <LegalDocView title={d.title} path={d.path} crumbLabel={d.crumbLabel} html={d.html} /> }; }
    case "kvkk": { const d = LEGAL_DOCS.kvkk; return { title: d.metaTitle, el: <LegalDocView title={d.title} path={d.path} crumbLabel={d.crumbLabel} html={d.html} /> }; }
  }
  return { title: "Sayfa bulunamadı", el: <NotFoundView /> };
}

function PreviewBanner() {
  return (
    <div className="border-b bg-amber-500/10 text-amber-900 dark:text-amber-200">
      <div className="container py-2 text-center text-xs">Önizleme sürümü · Hesaplamalar ve içerikler canlıdır; yönetim paneli, veritabanı ve haber API'si sunucu kurulumunda çalışır.</div>
    </div>
  );
}

function App() {
  const [path, setPath] = React.useState(currentPath());
  React.useEffect(() => {
    const onHash = () => {
      setPath(currentPath());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener("hashchange", onHash);
    // Metin içi kök göreli bağlantılar (haber gövdesi, rehber metni) ve sayfa içi çapalar
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest("a");
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
      const href = a.getAttribute("href") ?? "";
      if (a.hasAttribute("data-anchor")) {
        e.preventDefault();
        document.getElementById(href.slice(1))?.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (href.startsWith("/") && !href.startsWith("//")) {
        e.preventDefault();
        navigate(href);
      }
    };
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", onHash);
      document.removeEventListener("click", onClick);
    };
  }, []);
  const r = route(path);
  React.useEffect(() => {
    document.title = r.title.includes(SITE.name) ? r.title : `${r.title} | ${SITE.name}`;
  }, [r.title]);
  return (
    <>
      <PreviewBanner />
      <Header />
      <main key={path} className="animate-fade-up">{r.el}</main>
      <Footer />
    </>
  );
}

createRoot(document.getElementById("app")!).render(<App />);
