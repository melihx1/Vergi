import type { Bracket } from "../types";

/** Kuruş hassasiyetinde yuvarlama (half-up, kayan nokta hatalarına karşı EPSILON düzeltmeli). */
export function round2(n: number): number {
  return Math.round((n + Math.sign(n) * Number.EPSILON) * 100) / 100;
}

export function clampMin0(n: number): number {
  return n < 0 ? 0 : n;
}

export interface BracketSlice {
  from: number;
  to: number | null;
  rate: number;
  taxable: number;
  tax: number;
}

export interface ProgressiveResult {
  total: number;
  slices: BracketSlice[];
  marginalRate: number;
}

/**
 * Artan oranlı tarife hesabı. Gelirin tamamı tek oranla çarpılmaz;
 * her dilime düşen kısım kendi oranıyla vergilendirilir.
 */
export function progressiveTax(amount: number, brackets: Bracket[]): ProgressiveResult {
  if (!brackets.length) throw new Error("Tarife dilimi tanımlı değil");
  const base = clampMin0(amount);
  const slices: BracketSlice[] = [];
  let lower = 0;
  let total = 0;
  let marginalRate = brackets[0].rate;
  for (const br of brackets) {
    const upper = br.upTo ?? Infinity;
    const taxable = Math.max(0, Math.min(base, upper) - lower);
    const tax = taxable * br.rate;
    slices.push({ from: lower, to: br.upTo, rate: br.rate, taxable: round2(taxable), tax: round2(tax) });
    if (base > lower) marginalRate = br.rate;
    total += tax;
    if (base <= upper) {
      // kalan dilimleri 0 olarak listelemeye devam et (tabloda gösterim için)
    }
    lower = upper;
    if (!Number.isFinite(lower)) break;
  }
  return { total: round2(total), slices, marginalRate };
}

/** Sadece toplam vergiyi döndürür (round edilmemiş), kümülatif farklarda kullanılır. */
export function taxOnly(amount: number, brackets: Bracket[]): number {
  let lower = 0;
  let total = 0;
  const base = clampMin0(amount);
  for (const br of brackets) {
    const upper = br.upTo ?? Infinity;
    if (base > lower) total += (Math.min(base, upper) - lower) * br.rate;
    lower = upper;
  }
  return total;
}

export class CalcInputError extends Error {}

export function assertPositive(n: number, name: string) {
  if (!Number.isFinite(n) || n < 0) throw new CalcInputError(`${name} geçerli bir pozitif sayı olmalıdır`);
}
