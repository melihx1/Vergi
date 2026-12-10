import type { YearParams } from "../types";
import { assertPositive, round2 } from "./common";

export type PropertyKind = "konut" | "isyeri" | "arsa" | "arazi";

export interface PropertyTaxInput {
  kind: PropertyKind;
  metropolitan: boolean;
  /** Vergiye esas değer (belediyeden öğrenilir) */
  taxValue: number;
  /** Hisse oranı (0-1) */
  share?: number;
  /** 1319 s. Kanun md. 8/2 kapsamında tek konut muafiyeti şartlarını taşıyor mu */
  singleHomeExemption?: boolean;
}

/** PropertyTaxCalculator — 1319 sayılı Emlak Vergisi Kanunu md. 8 ve 18 */
export function calculatePropertyTax(p: YearParams, input: PropertyTaxInput) {
  assertPositive(input.taxValue, "Vergiye esas değer");
  const share = input.share ?? 1;
  if (share <= 0 || share > 1) throw new Error("Hisse oranı 0 ile 1 arasında olmalı");
  const r = p.property.value.rates[input.kind];
  const rate = input.metropolitan ? r.metropolitan : r.normal;
  const otherRate = input.metropolitan ? r.normal : r.metropolitan;
  const exempt = input.kind === "konut" && !!input.singleHomeExemption;
  const base = input.taxValue * share;
  const annual = exempt ? 0 : round2(base * rate);
  return {
    year: p.year, rate, otherRate, base: round2(base), exempt, annual,
    installment: round2(annual / 2),
    alternativeAnnual: round2(base * otherRate),
  };
}
