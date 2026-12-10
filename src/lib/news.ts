export interface NewsSource { title: string; url: string; date?: string }
export interface NewsArticle {
  slug: string;
  title: string;
  summary: string;
  category: string;
  publishedAt: string;
  updatedAt?: string;
  author: string;
  origin: "manual" | "scheduled-task";
  status: "published" | "review" | "draft";
  tags: string[];
  bodyHtml: string;
  sources: NewsSource[];
}

export const NEWS_CATEGORIES = [
  "Türkiye ekonomisi", "Vergi düzenlemeleri", "Enflasyon", "Merkez Bankası", "Faiz kararları", "Döviz piyasaları",
  "Borsa İstanbul", "Ekonomik büyüme", "Kamu maliyesi", "Vergi ve harç değişiklikleri", "Asgari ücret ve çalışan hakları", "Şirketler ve finans",
];

/** Haber metnine konuya uygun iç bağlantılar önerir (otomatik iç linkleme kuralları). */
export const INTERNAL_LINK_RULES: { pattern: RegExp; href: string; anchor: string }[] = [
  { pattern: /\bMTV\b|motorlu taşıtlar vergisi/i, href: "/mtv-hesaplama-2027", anchor: "MTV hesaplama" },
  { pattern: /gelir vergisi|vergi dilim/i, href: "/gelir-vergisi-hesaplama-2027", anchor: "gelir vergisi hesaplama" },
  { pattern: /asgari ücret|maaş|bordro/i, href: "/maas-hesaplama-2027", anchor: "maaş hesaplama" },
  { pattern: /pasaport/i, href: "/pasaport-harci-hesaplama-2027", anchor: "pasaport harcı" },
  { pattern: /ehliyet|sürücü belgesi/i, href: "/ehliyet-harci-hesaplama-2027", anchor: "ehliyet harcı" },
  { pattern: /IMEI|telefon kayıt/i, href: "/telefon-imei-kayit-harci-2027", anchor: "IMEI kayıt harcı" },
  { pattern: /\bKDV\b|katma değer/i, href: "/kdv-hesaplama-2027", anchor: "KDV hesaplama" },
  { pattern: /emlak vergisi/i, href: "/emlak-vergisi-hesaplama-2027", anchor: "emlak vergisi hesaplama" },
  { pattern: /tapu/i, href: "/tapu-harci-hesaplama-2027", anchor: "tapu harcı hesaplama" },
  { pattern: /kira geliri|kira istisna/i, href: "/kira-geliri-vergisi-hesaplama-2027", anchor: "kira geliri vergisi" },
  { pattern: /kurumlar vergisi/i, href: "/kurumlar-vergisi-hesaplama-2027", anchor: "kurumlar vergisi hesaplama" },
  { pattern: /yeniden değerleme|2027.*(zam|artış)/i, href: "/2027-vergi-artislari", anchor: "2027 vergi artışları" },
  { pattern: /enflasyon|TÜFE|ÜFE/i, href: "/2027-vergi-artislari", anchor: "2027 tahmin merkezi" },
  { pattern: /damga vergisi/i, href: "/damga-vergisi-hesaplama-2027", anchor: "damga vergisi hesaplama" },
  { pattern: /\bÖTV\b|özel tüketim/i, href: "/otv-hesaplama-2027", anchor: "ÖTV hesaplama" },
  { pattern: /\bÖİV\b|özel iletişim/i, href: "/ozel-iletisim-vergisi-hesaplama-2027", anchor: "ÖİV hesaplama" },
  { pattern: /veraset|miras|intikal/i, href: "/veraset-intikal-vergisi-hesaplama-2027", anchor: "veraset ve intikal vergisi" },
  { pattern: /serbest meslek|makbuz|SMM/i, href: "/serbest-meslek-vergisi-hesaplama-2027", anchor: "serbest meslek vergisi" },
  { pattern: /değer artış|gayrimenkul satış kazanc/i, href: "/deger-artis-kazanci-hesaplama-2027", anchor: "değer artış kazancı" },
  { pattern: /işveren maliyet|istihdam maliyet/i, href: "/isveren-maliyeti-hesaplama-2027", anchor: "işveren maliyeti hesaplama" },
  { pattern: /beyanname|vergi takvim|son ödeme/i, href: "/vergi-takvimi-2027", anchor: "vergi takvimi 2027" },
];

export function suggestInternalLinks(text: string, max = 5) {
  const seen = new Set<string>();
  const out: { href: string; anchor: string }[] = [];
  for (const r of INTERNAL_LINK_RULES) {
    if (r.pattern.test(text) && !seen.has(r.href)) {
      seen.add(r.href);
      out.push({ href: r.href, anchor: r.anchor });
    }
    if (out.length >= max) break;
  }
  return out;
}

export function countInternalLinks(html: string) {
  return (html.match(/href="\/(?!\/)/g) ?? []).length;
}
