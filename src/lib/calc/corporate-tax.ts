import type { YearParams } from "../types";
import { assertPositive, clampMin0, round2 } from "./common";

export interface CorporateTaxInput {
  /** Ticari bilanço kârı */
  commercialProfit: number;
  /** Kanunen kabul edilmeyen giderler (KKEG) */
  nonDeductible?: number;
  /** İndirim ve istisnalar toplamı */
  exemptions?: number;
  /** Geçmiş yıl zararları */
  carriedLosses?: number;
  financialSector?: boolean;
  /** Yıl içinde ödenen geçici vergiler */
  prepaidTax?: number;
}

/** CorporateTaxCalculator — 5520 s. KVK md. 32 ve 32/C (yurt içi asgari kurumlar vergisi) */
export function calculateCorporateTax(p: YearParams, i: CorporateTaxInput) {
  assertPositive(i.commercialProfit, "Ticari kâr");
  const c = p.corporate.value;
  const rate = i.financialSector ? c.financial : c.standard;
  const profit = i.commercialProfit + (i.nonDeductible ?? 0);
  const base = clampMin0(profit - (i.carriedLosses ?? 0) - (i.exemptions ?? 0));
  const regularTax = round2(base * rate);
  // Asgari vergi: indirim ve istisnalar düşülmeden önceki kurum kazancı üzerinden (basitleştirilmiş)
  const minimumBase = clampMin0(profit);
  const minimumTax = c.minimumRate != null ? round2(minimumBase * c.minimumRate) : 0;
  const tax = Math.max(regularTax, minimumTax);
  const payable = round2(tax - (i.prepaidTax ?? 0));
  return {
    year: p.year, rate, base: round2(base), regularTax, minimumRate: c.minimumRate, minimumTax,
    minimumApplied: minimumTax > regularTax, tax, payable,
    effectiveRate: i.commercialProfit > 0 ? tax / i.commercialProfit : 0,
  };
}
