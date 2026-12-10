import type { YearParams } from "../types";
import { assertPositive, clampMin0, progressiveTax, round2 } from "./common";

/* ---------------- Serbest meslek kazancı (GVK md. 65) ---------------- */
export function calculateFreelanceTax(p: YearParams, i: { revenue: number; expenses: number; withheld?: number }) {
  assertPositive(i.revenue, "Hasılat");
  const base = round2(clampMin0(i.revenue - (i.expenses ?? 0)));
  const prog = progressiveTax(base, p.incomeTax.value.nonWage);
  const withheld = i.withheld ?? round2(i.revenue * p.freelance.value.withholdingRate);
  return {
    year: p.year, base, progressive: prog, tax: prog.total, withheld,
    payable: round2(prog.total - withheld),
    effectiveRate: i.revenue > 0 ? prog.total / i.revenue : 0,
  };
}

/* ---------------- Kira geliri (GVK md. 21, 70, 74) ---------------- */
export function calculateRentTax(
  p: YearParams,
  i: { annualRent: number; residential: boolean; method: "goturu" | "gercek"; actualExpenses?: number; eligibleForExemption: boolean; withheld?: number },
) {
  assertPositive(i.annualRent, "Yıllık kira geliri");
  const r = p.rent.value;
  const exemption = i.residential && i.eligibleForExemption ? Math.min(r.residentialExemption, i.annualRent) : 0;
  const afterExemption = i.annualRent - exemption;
  // Götürü giderde gider, istisna düşüldükten sonraki tutarın %15'idir.
  const expenses = i.method === "goturu" ? afterExemption * r.lumpSumExpenseRate : Math.min(i.actualExpenses ?? 0, afterExemption);
  const base = round2(clampMin0(afterExemption - expenses));
  const prog = progressiveTax(base, p.incomeTax.value.nonWage);
  const withheld = i.withheld ?? 0;
  return { year: p.year, exemption, expenses: round2(expenses), base, progressive: prog, tax: prog.total, withheld, payable: round2(prog.total - withheld) };
}

/* ---------------- Değer artış kazancı (GVK mük. md. 80-81) ---------------- */
export function calculateCapitalGains(
  p: YearParams,
  i: { salePrice: number; cost: number; expenses?: number; assetType: "gayrimenkul" | "diger"; holdingYears: number; indexStart?: number; indexEnd?: number },
) {
  assertPositive(i.salePrice, "Satış bedeli");
  assertPositive(i.cost, "Alış bedeli");
  if (i.assetType === "gayrimenkul" && i.holdingYears >= 5) {
    return { year: p.year, exemptByHolding: true as const, indexedCost: i.cost, gain: 0, exemption: 0, base: 0, tax: 0, progressive: null };
  }
  let indexedCost = i.cost;
  let indexed = false;
  if (i.indexStart && i.indexEnd && i.indexStart > 0) {
    const ratio = i.indexEnd / i.indexStart;
    if (ratio - 1 >= p.capitalGains.value.indexThreshold) {
      indexedCost = round2(i.cost * ratio);
      indexed = true;
    }
  }
  const gain = round2(clampMin0(i.salePrice - indexedCost - (i.expenses ?? 0)));
  const exemption = i.assetType === "diger" ? Math.min(p.capitalGains.value.exemption, gain) : 0;
  const base = round2(gain - exemption);
  const prog = progressiveTax(base, p.incomeTax.value.nonWage);
  return { year: p.year, exemptByHolding: false as const, indexed, indexedCost, gain, exemption, base, progressive: prog, tax: prog.total };
}

/* ---------------- Veraset ve intikal vergisi (VİVK md. 16) ---------------- */
export function calculateInheritanceTax(
  p: YearParams,
  i: { amount: number; kind: "veraset" | "ivazsiz"; relation: "altsoy-es" | "es-cocuksuz" | "diger" },
) {
  assertPositive(i.amount, "İntikal eden değer");
  const v = p.inheritance.value;
  if (!v.brackets.length) throw new Error(`${p.year} yılı veraset tarifesi veri setinde yok`);
  let exemption = 0;
  if (i.kind === "ivazsiz") exemption = v.exemptionGift;
  else if (i.relation === "altsoy-es") exemption = v.exemptionDescendantSpouse;
  else if (i.relation === "es-cocuksuz") exemption = v.exemptionSpouseNoChild;
  const base = round2(clampMin0(i.amount - exemption));
  const brackets = v.brackets.map((b) => ({ upTo: b.upTo, rate: i.kind === "veraset" ? b.inheritanceRate : b.giftRate }));
  const prog = progressiveTax(base, brackets);
  return { year: p.year, exemption, base, progressive: prog, tax: prog.total, effectiveRate: prog.total / i.amount };
}

/* ---------------- Damga vergisi (488 s. Kanun) ---------------- */
export type StampDoc = "sozlesme" | "kira" | "bordro" | "makbuz";
export function calculateStampTax(p: YearParams, i: { amount: number; doc: StampDoc; copies?: number }) {
  assertPositive(i.amount, "Belge tutarı");
  const s = p.stamp.value;
  const rate = { sozlesme: s.contractRate, kira: s.leaseRate, bordro: s.payrollRate, makbuz: s.receiptRate }[i.doc];
  let tax = i.amount * rate;
  const capped = s.maxPerDocument != null && tax > s.maxPerDocument;
  if (capped) tax = s.maxPerDocument!;
  const copies = i.copies ?? 1;
  return { year: p.year, rate, perCopy: round2(tax), copies, tax: round2(tax * copies), capped };
}

/* ---------------- ÖTV (oran bazlı) ---------------- */
export function calculateOtv(i: { base: number; otvRate: number; vatRate: number }) {
  assertPositive(i.base, "ÖTV matrahı");
  const otv = round2(i.base * i.otvRate);
  const vat = round2((i.base + otv) * i.vatRate);
  return { base: i.base, otv, vatBase: round2(i.base + otv), vat, total: round2(i.base + otv + vat) };
}

/* ---------------- Özel iletişim vergisi ---------------- */
export function calculateOiv(p: YearParams, i: { base: number; vatRate?: number }) {
  assertPositive(i.base, "Hizmet bedeli");
  const rate = p.oiv.value.rate;
  const oiv = round2(i.base * rate);
  const vatRate = i.vatRate ?? p.vat.value.general;
  const vat = round2((i.base + oiv) * vatRate);
  return { year: p.year, rate, oiv, vat, total: round2(i.base + oiv + vat) };
}

/* ---------------- Tapu harcı (492 s. Kanun (4) s. tarife) ---------------- */
export function calculateDeedFee(p: YearParams, i: { declaredValue: number }) {
  assertPositive(i.declaredValue, "Beyan edilen değer");
  const d = p.deed.value;
  const buyer = round2(i.declaredValue * d.buyerRate);
  const seller = round2(i.declaredValue * d.sellerRate);
  return { year: p.year, buyer, seller, total: round2(buyer + seller) };
}

/* ---------------- Maktu harç tabloları ---------------- */
export function lookupPassport(p: YearParams) {
  return p.passport;
}
export function lookupLicense(p: YearParams) {
  return p.license;
}
