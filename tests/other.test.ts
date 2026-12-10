import { describe, expect, it } from "vitest";
import {
  calculateCapitalGains, calculateCorporateTax, calculateDeedFee, calculateFreelanceTax, calculateInheritanceTax,
  calculateOiv, calculatePropertyTax, calculateRentTax, calculateStampTax, calculateVatInvoice, calculateVatLine, round2,
} from "@/lib/calc";
import { SEED_PARAMS } from "@/lib/params";

const p = SEED_PARAMS[2026];

describe("VatCalculator", () => {
  it("hariçten dahile ve dahilden hariçe", () => {
    expect(calculateVatLine({ amount: 1000, rate: 0.2, direction: "haric-to-dahil" })).toMatchObject({ net: 1000, vat: 200, gross: 1200 });
    expect(calculateVatLine({ amount: 1200, rate: 0.2, direction: "dahil-to-haric" })).toMatchObject({ net: 1000, vat: 200, gross: 1200 });
    expect(calculateVatLine({ amount: 110, rate: 0.1, direction: "dahil-to-haric" }).net).toBe(100);
  });
  it("çok satırlı faturada oran bazında toplar", () => {
    const r = calculateVatInvoice([
      { amount: 100, quantity: 3, rate: 0.2, direction: "haric-to-dahil" },
      { amount: 50, rate: 0.01, direction: "haric-to-dahil" },
      { amount: 10, rate: 0.2, direction: "haric-to-dahil" },
    ]);
    expect(r.net).toBe(360);
    expect(r.vat).toBe(62.5);
    expect(r.byRate).toEqual([{ rate: 0.01, net: 50, vat: 0.5 }, { rate: 0.2, net: 310, vat: 62 }]);
  });
  it("yuvarlama: 0,005 kuruş yukarı yuvarlanır", () => {
    expect(round2(1.005)).toBe(1.01);
  });
});

describe("PropertyTaxCalculator", () => {
  it("büyükşehirde konut binde 2", () => {
    const r = calculatePropertyTax(p, { kind: "konut", metropolitan: true, taxValue: 2_000_000 });
    expect(r.annual).toBe(4000);
    expect(r.installment).toBe(2000);
    expect(r.alternativeAnnual).toBe(2000);
  });
  it("tek konut muafiyeti sıfır vergi", () => {
    expect(calculatePropertyTax(p, { kind: "konut", metropolitan: true, taxValue: 2_000_000, singleHomeExemption: true }).annual).toBe(0);
  });
  it("hisseli mülk", () => {
    expect(calculatePropertyTax(p, { kind: "arsa", metropolitan: false, taxValue: 1_000_000, share: 0.5 }).annual).toBe(1500);
  });
});

describe("CorporateTaxCalculator", () => {
  it("%25 standart oran", () => {
    expect(calculateCorporateTax(p, { commercialProfit: 1_000_000 }).tax).toBe(250000);
  });
  it("istisnalar matrahı eritince asgari kurumlar vergisi devreye girer", () => {
    const r = calculateCorporateTax(p, { commercialProfit: 1_000_000, exemptions: 800_000 });
    expect(r.regularTax).toBe(50000);
    expect(r.minimumTax).toBe(100000);
    expect(r.minimumApplied).toBe(true);
    expect(r.tax).toBe(100000);
  });
});

describe("Diğer hesaplayıcılar", () => {
  it("serbest meslek: stopaj mahsubu", () => {
    const r = calculateFreelanceTax(p, { revenue: 1_000_000, expenses: 0 });
    expect(r.tax).toBe(232500);
    expect(r.withheld).toBe(200000);
    expect(r.payable).toBe(32500);
  });
  it("kira: 500.000 TL konut kirası, götürü gider, istisnalı", () => {
    const r = calculateRentTax(p, { annualRent: 500000, residential: true, method: "goturu", eligibleForExemption: true });
    expect(r.exemption).toBe(58000);
    expect(r.expenses).toBe(66300);
    expect(r.base).toBe(375700);
    expect(r.tax).toBe(28500 + (375700 - 190000) * 0.2);
  });
  it("değer artışı: 5 yıldan uzun elde tutulan gayrimenkul vergisiz", () => {
    expect(calculateCapitalGains(p, { salePrice: 5e6, cost: 1e6, assetType: "gayrimenkul", holdingYears: 6 }).tax).toBe(0);
  });
  it("değer artışı: Yİ-ÜFE artışı %10'un altındaysa endeksleme yapılmaz", () => {
    const r = calculateCapitalGains(p, { salePrice: 2e6, cost: 1e6, assetType: "gayrimenkul", holdingYears: 2, indexStart: 100, indexEnd: 109 });
    expect(r.exemptByHolding).toBe(false);
    if (!r.exemptByHolding) expect(r.indexed).toBe(false);
  });
  it("veraset: istisna sonrası artan oranlı", () => {
    const r = calculateInheritanceTax(p, { amount: 5_000_000, kind: "veraset", relation: "altsoy-es" });
    expect(r.base).toBe(5_000_000 - 3648165);
    expect(r.tax).toBe(round2((5_000_000 - 3648165) * 0.01));
  });
  it("damga: kira sözleşmesi binde 1,89", () => {
    expect(calculateStampTax(p, { amount: 240000, doc: "kira" }).tax).toBe(453.6);
  });
  it("tapu harcı alıcı + satıcı %4", () => {
    expect(calculateDeedFee(p, { declaredValue: 3_000_000 }).total).toBe(120000);
  });
  it("ÖİV KDV matrahına dahil", () => {
    const r = calculateOiv(p, { base: 100 });
    expect(r.oiv).toBe(10);
    expect(r.vat).toBe(22);
  });
});
