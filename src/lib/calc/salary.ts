import type { YearParams } from "../types";
import { assertPositive, clampMin0, round2, taxOnly } from "./common";

export type EmployerIncentive = "yok" | "genel" | "imalat";

export interface SalaryInput {
  /** Aylık brüt ücret; 12 elemanlı dizi verilirse aylara göre farklı ücret kullanılır */
  monthlyGross: number | number[];
  incentive?: EmployerIncentive;
  /** Asgari ücret GV ve DV istisnası (7349 sayılı Kanun) */
  applyMinWageExemption?: boolean;
}

export interface SalaryMonth {
  month: number;
  gross: number;
  sgkBase: number;
  sgkEmployee: number;
  unemploymentEmployee: number;
  incomeTaxBase: number;
  cumulativeTaxBase: number;
  incomeTaxCalculated: number;
  minWageIncomeTaxExemption: number;
  incomeTax: number;
  stampTaxCalculated: number;
  minWageStampExemption: number;
  stampTax: number;
  totalDeductions: number;
  net: number;
  sgkEmployer: number;
  unemploymentEmployer: number;
  employerCost: number;
  /** Bu ay matrahın ulaştığı en yüksek dilim oranı */
  bracketRate: number;
}

export interface SalaryResult {
  year: number;
  months: SalaryMonth[];
  totals: Omit<SalaryMonth, "month" | "cumulativeTaxBase" | "bracketRate" | "sgkBase">;
  averageNet: number;
}

const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
export const monthName = (m: number) => MONTHS[m - 1];

function bracketRateAt(cum: number, p: YearParams) {
  let lower = 0;
  for (const b of p.incomeTax.value.wage) {
    const upper = b.upTo ?? Infinity;
    if (cum <= upper) return b.rate;
    lower = upper;
  }
  return p.incomeTax.value.wage[p.incomeTax.value.wage.length - 1].rate;
}

/**
 * SalaryCalculator — kümülatif matrah esaslı aylık bordro hesabı.
 * Gelir vergisi her ay kümülatif matrah üzerinden fark yöntemiyle hesaplanır;
 * asgari ücret istisnası da aynı yöntemle asgari ücretin kümülatif matrahına göre bulunur.
 */
export function calculateSalary(p: YearParams, input: SalaryInput): SalaryResult {
  const pay = p.payroll.value;
  const wage = p.incomeTax.value.wage;
  const grosses = Array.isArray(input.monthlyGross) ? input.monthlyGross : Array(12).fill(input.monthlyGross);
  if (grosses.length !== 12) throw new Error("12 aylık brüt ücret gerekli");
  grosses.forEach((g, i) => assertPositive(g, `${i + 1}. ay brüt ücret`));
  const applyMw = input.applyMinWageExemption !== false;
  const discount =
    input.incentive === "imalat" ? pay.sgkEmployerDiscountManufacturing : input.incentive === "genel" ? pay.sgkEmployerDiscount : 0;

  const mwBase = pay.minWageGross * (1 - pay.sgkEmployee - pay.unemploymentEmployee);
  const mwStamp = round2(pay.minWageGross * pay.stampRate);

  let cum = 0;
  const months: SalaryMonth[] = grosses.map((gross, i) => {
    const m = i + 1;
    const sgkBase = Math.min(gross, pay.sgkCeilingMonthly);
    const sgkEmployee = round2(sgkBase * pay.sgkEmployee);
    const unemploymentEmployee = round2(sgkBase * pay.unemploymentEmployee);
    const incomeTaxBase = round2(gross - sgkEmployee - unemploymentEmployee);
    const prev = cum;
    cum = round2(cum + incomeTaxBase);
    const incomeTaxCalculated = round2(taxOnly(cum, wage) - taxOnly(prev, wage));
    let minWageIncomeTaxExemption = 0;
    let minWageStampExemption = 0;
    if (applyMw) {
      minWageIncomeTaxExemption = round2(Math.min(taxOnly(mwBase * m, wage) - taxOnly(mwBase * (m - 1), wage), incomeTaxCalculated));
    }
    const incomeTax = round2(clampMin0(incomeTaxCalculated - minWageIncomeTaxExemption));
    const stampTaxCalculated = round2(gross * pay.stampRate);
    if (applyMw) minWageStampExemption = Math.min(mwStamp, stampTaxCalculated);
    const stampTax = round2(clampMin0(stampTaxCalculated - minWageStampExemption));
    const totalDeductions = round2(sgkEmployee + unemploymentEmployee + incomeTax + stampTax);
    const net = round2(gross - totalDeductions);
    const sgkEmployer = round2(sgkBase * clampMin0(pay.sgkEmployer - discount));
    const unemploymentEmployer = round2(sgkBase * pay.unemploymentEmployer);
    const employerCost = round2(gross + sgkEmployer + unemploymentEmployer);
    return {
      month: m, gross, sgkBase, sgkEmployee, unemploymentEmployee, incomeTaxBase, cumulativeTaxBase: cum,
      incomeTaxCalculated, minWageIncomeTaxExemption, incomeTax, stampTaxCalculated, minWageStampExemption, stampTax,
      totalDeductions, net, sgkEmployer, unemploymentEmployer, employerCost, bracketRate: bracketRateAt(cum, p),
    };
  });

  const sum = (k: keyof SalaryMonth) => round2(months.reduce((a, x) => a + (x[k] as number), 0));
  const totals = {
    gross: sum("gross"), sgkEmployee: sum("sgkEmployee"), unemploymentEmployee: sum("unemploymentEmployee"),
    incomeTaxBase: sum("incomeTaxBase"), incomeTaxCalculated: sum("incomeTaxCalculated"),
    minWageIncomeTaxExemption: sum("minWageIncomeTaxExemption"), incomeTax: sum("incomeTax"),
    stampTaxCalculated: sum("stampTaxCalculated"), minWageStampExemption: sum("minWageStampExemption"), stampTax: sum("stampTax"),
    totalDeductions: sum("totalDeductions"), net: sum("net"), sgkEmployer: sum("sgkEmployer"),
    unemploymentEmployer: sum("unemploymentEmployer"), employerCost: sum("employerCost"),
  };
  return { year: p.year, months, totals, averageNet: round2(totals.net / 12) };
}

/** Net ücretten brüt ücrete (belirtilen ay için) ikili arama ile çözüm. */
export function grossFromNet(p: YearParams, targetNet: number, month = 1, incentive: EmployerIncentive = "yok"): number {
  assertPositive(targetNet, "Net ücret");
  let lo = targetNet, hi = targetNet * 3 + 10000;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    const r = calculateSalary(p, { monthlyGross: mid, incentive });
    if (r.months[month - 1].net < targetNet) lo = mid; else hi = mid;
  }
  return round2(hi);
}
