import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const tl = new Intl.NumberFormat("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const tl0 = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 });
const pct = new Intl.NumberFormat("tr-TR", { style: "percent", minimumFractionDigits: 0, maximumFractionDigits: 2 });

export const fmtTL = (n: number) => `${tl.format(n)} TL`;
export const fmtTL0 = (n: number) => `${tl0.format(n)} TL`;
export const fmtNum = (n: number) => tl0.format(n);
export const fmtPct = (n: number) => pct.format(n);
export const fmtPermille = (n: number) => `binde ${new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 }).format(n * 1000)}`;

export function fmtDate(iso: string, withTime = false) {
  const d = new Date(iso);
  return d.toLocaleDateString("tr-TR", {
    day: "numeric", month: "long", year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" } : { timeZone: "Europe/Istanbul" }),
  });
}

/** "1.234.567,89" veya "1234567.89" biçimindeki girdiyi sayıya çevirir. */
export function parseTrNumber(s: string): number {
  const t = s.replace(/\s|TL/gi, "");
  if (!t) return NaN;
  if (t.includes(",")) return Number(t.replace(/\./g, "").replace(",", "."));
  // Yalnızca nokta varsa: binlik ayırıcı mı ondalık mı? 3 haneli gruplar binlik kabul edilir.
  if (/^\d{1,3}(\.\d{3})+$/.test(t)) return Number(t.replace(/\./g, ""));
  return Number(t);
}

export function slugify(s: string) {
  const map: Record<string, string> = { ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", Ç: "c", Ğ: "g", İ: "i", Ö: "o", Ş: "s", Ü: "u" };
  return s
    .replace(/[çğıöşüÇĞİÖŞÜ]/g, (c) => map[c])
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 90);
}

/** Oranı yüzde sayısı olarak biçimlendirir: 0.14 → "14", 0.0075 → "0,75" (kayan nokta artıklarını temizler). */
export const pc = (rate: number) => (rate * 100).toLocaleString("tr-TR", { maximumFractionDigits: 2 });
