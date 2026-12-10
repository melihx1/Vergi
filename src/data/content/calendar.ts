export interface CalendarItem {
  date: string; // YYYY-MM-DD
  title: string;
  kind: "beyan" | "odeme" | "taksit";
  tax: string;
  href?: string;
  recurring?: string;
}

/** 2027 vergi takvimi (son gün hafta sonuna denk gelirse izleyen ilk iş gününe kayar — 213 s. VUK md. 18). */
export const CALENDAR_2027: CalendarItem[] = [
  { date: "2027-01-26", title: "Muhtasar ve prim hizmet beyannamesi (Aralık 2026)", kind: "beyan", tax: "Muhtasar", recurring: "Her ayın 26'sı" },
  { date: "2027-01-28", title: "KDV beyanı ve ödemesi (Aralık 2026)", kind: "beyan", tax: "KDV", href: "/kdv-hesaplama-2027", recurring: "Her ayın 28'i" },
  { date: "2027-02-01", title: "MTV 1. taksit son gün (31 Ocak Pazar)", kind: "taksit", tax: "MTV", href: "/mtv-hesaplama-2027" },
  { date: "2027-03-31", title: "Yıllık gelir vergisi beyannamesi ve 1. taksit", kind: "beyan", tax: "Gelir vergisi", href: "/gelir-vergisi-hesaplama-2027" },
  { date: "2027-04-30", title: "Kurumlar vergisi beyannamesi ve ödemesi", kind: "beyan", tax: "Kurumlar vergisi", href: "/kurumlar-vergisi-hesaplama-2027" },
  { date: "2027-05-17", title: "1. dönem geçici vergi beyanı ve ödemesi", kind: "beyan", tax: "Geçici vergi" },
  { date: "2027-05-31", title: "Emlak vergisi 1. taksit son gün", kind: "taksit", tax: "Emlak vergisi", href: "/emlak-vergisi-hesaplama-2027" },
  { date: "2027-05-31", title: "Veraset ve intikal vergisi taksiti", kind: "taksit", tax: "Veraset ve intikal" },
  { date: "2027-08-02", title: "MTV 2. taksit son gün (31 Temmuz Cumartesi)", kind: "taksit", tax: "MTV", href: "/mtv-hesaplama-2027" },
  { date: "2027-08-02", title: "Yıllık gelir vergisi 2. taksit (31 Temmuz Cumartesi)", kind: "taksit", tax: "Gelir vergisi", href: "/gelir-vergisi-hesaplama-2027" },
  { date: "2027-08-17", title: "2. dönem geçici vergi beyanı ve ödemesi", kind: "beyan", tax: "Geçici vergi" },
  { date: "2027-11-17", title: "3. dönem geçici vergi beyanı ve ödemesi", kind: "beyan", tax: "Geçici vergi" },
  { date: "2027-11-30", title: "Emlak vergisi 2. taksit son gün", kind: "taksit", tax: "Emlak vergisi", href: "/emlak-vergisi-hesaplama-2027" },
  { date: "2027-11-30", title: "Veraset ve intikal vergisi taksiti", kind: "taksit", tax: "Veraset ve intikal" },
];
