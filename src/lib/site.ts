export const SITE = {
  name: "Mizan",
  tagline: "Vergi ve Ekonomi Platformu",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.ornek-vergi-platformu.com.tr",
  description:
    "Türkiye'nin vergi ve ekonomi platformu: maaş, gelir vergisi, MTV, KDV, emlak vergisi ve harç hesaplama araçları; güncel vergi oranları, 2027 tahminleri ve günlük ekonomi haberleri.",
  locale: "tr_TR",
};

export const NAV = [
  { href: "/vergi-hesaplama", label: "Hesaplama araçları" },
  { href: "/guncel-vergi-oranlari", label: "Vergi oranları" },
  { href: "/2027-vergi-artislari", label: "2027 tahminleri" },
  { href: "/ekonomi-haberleri", label: "Haberler" },
  { href: "/vergi-takvimi", label: "Vergi takvimi" },
];
