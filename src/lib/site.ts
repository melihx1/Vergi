export const SITE = {
  name: "Güncel Vergiler",
  tagline: "Vergi ve Ekonomi Platformu",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://guncelvergiler.com",
  description:
    "Türkiye'nin vergi ve ekonomi platformu: maaş, gelir vergisi, MTV, KDV, emlak vergisi ve harç hesaplama araçları; güncel vergi oranları, 2027 tahminleri ve günlük ekonomi haberleri.",
  locale: "tr_TR",
};

// TCMB politika faizi canlı/anahtarsız bir API'den güvenilir alınamadığı için
// tarihli referans değer olarak tutulur ve ekranda "itibarıyla" etiketiyle gösterilir.
// Değiştiğinde buradaki iki alanı güncelleyin.
export const MARKET = {
  tcmbPolicyRate: 36.0, // % — TCMB bir hafta vadeli repo (10.12.2026 PPK: sabit)
  tcmbAsOf: "2026-12-10",
};

export const NAV = [
  { href: "/vergi-hesaplama", label: "Hesaplama araçları" },
  { href: "/guncel-vergi-oranlari", label: "Vergi oranları" },
  { href: "/2027-vergi-artislari", label: "2027 tahminleri" },
  { href: "/ekonomi-haberleri", label: "Haberler" },
  { href: "/vergi-takvimi-2027", label: "Vergi takvimi" },
];
