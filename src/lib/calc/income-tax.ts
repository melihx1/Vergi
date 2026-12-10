import type { YearParams } from "../types";
import { assertPositive, clampMin0, progressiveTax, round2, taxOnly, type ProgressiveResult } from "./common";

export type IncomeType = "ucret" | "serbest-meslek" | "diger";

export interface IncomeTaxInput {
  /** Yıllık brüt gelir */
  annualGross: number;
  incomeType: IncomeType;
  /** Ücretlilerde SGK + işsizlik işçi payı yıllık matrahtan düşülsün mü */
  deductSocialSecurity?: boolean;
  /** Ücretlilerde asgari ücret istisnası uygulansın mı */
  applyMinWageExemption?: boolean;
  /** Ek indirimler (bağış, eğitim-sağlık vb. — kullanıcı beyanı) */
  otherDeductions?: number;
}

export interface IncomeTaxResult {
  year: number;
  tariff: "ucret" | "ucret-disi";
  gross: number;
  socialSecurity: number;
  otherDeductions: number;
  taxBase: number;
  progressive: ProgressiveResult;
  minWageExemption: number;
  totalTax: number;
  effectiveRate: number;
  marginalRate: number;
  netIncome: number;
}

/** IncomeTaxCalculator — GVK md. 103 tarifesi */
export function calculateIncomeTax(p: YearParams, input: IncomeTaxInput): IncomeTaxResult {
  assertPositive(input.annualGross, "Yıllık brüt gelir");
  const isWage = input.incomeType === "ucret";
  const brackets = isWage ? p.incomeTax.value.wage : p.incomeTax.value.nonWage;
  const pay = p.payroll.value;

  let socialSecurity = 0;
  if (isWage && input.deductSocialSecurity !== false) {
    const base = Math.min(input.annualGross, pay.sgkCeilingMonthly * 12);
    socialSecurity = round2(base * (pay.sgkEmployee + pay.unemploymentEmployee));
  }
  const otherDeductions = clampMin0(input.otherDeductions ?? 0);
  const taxBase = round2(clampMin0(input.annualGross - socialSecurity - otherDeductions));
  const progressive = progressiveTax(taxBase, brackets);

  let minWageExemption = 0;
  if (isWage && input.applyMinWageExemption !== false) {
    const mwAnnualBase = pay.minWageGross * (1 - pay.sgkEmployee - pay.unemploymentEmployee) * 12;
    minWageExemption = round2(Math.min(taxOnly(mwAnnualBase, brackets), progressive.total));
  }
  const totalTax = round2(clampMin0(progressive.total - minWageExemption));
  const netIncome = round2(input.annualGross - socialSecurity - totalTax);
  return {
    year: p.year,
    tariff: isWage ? "ucret" : "ucret-disi",
    gross: input.annualGross,
    socialSecurity,
    otherDeductions,
    taxBase,
    progressive,
    minWageExemption,
    totalTax,
    effectiveRate: input.annualGross > 0 ? totalTax / input.annualGross : 0,
    marginalRate: progressive.marginalRate,
    netIncome,
  };
}
