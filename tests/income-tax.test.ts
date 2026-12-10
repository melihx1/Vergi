import { describe, expect, it } from "vitest";
import { calculateIncomeTax, progressiveTax } from "@/lib/calc";
import { SEED_PARAMS } from "@/lib/params";

const p26 = SEED_PARAMS[2026];
const p25 = SEED_PARAMS[2025];

describe("progressiveTax — resmî tarife kümülatif tutarları", () => {
  // GVK md. 103 tarifesinde yazılı kümülatif vergi tutarlarıyla karşılaştırma
  it.each([
    [2026, "nonWage", 190000, 28500],
    [2026, "nonWage", 400000, 70500],
    [2026, "nonWage", 1000000, 232500],
    [2026, "nonWage", 5300000, 1737500],
    [2026, "wage", 1500000, 367500],
    [2026, "wage", 5300000, 1697500],
    [2025, "nonWage", 158000, 23700],
    [2025, "nonWage", 330000, 58100],
    [2025, "nonWage", 800000, 185000],
    [2025, "nonWage", 4300000, 1410000],
    [2025, "wage", 1200000, 293000],
    [2025, "wage", 4300000, 1378000],
  ] as const)("%i %s %i TL → %i TL", (year, kind, amount, expected) => {
    expect(progressiveTax(amount, SEED_PARAMS[year].incomeTax.value[kind]).total).toBe(expected);
  });

  it("geliri tek oranla çarpmaz (artan oranlılık)", () => {
    const r = progressiveTax(500000, p26.incomeTax.value.nonWage);
    expect(r.total).toBe(70500 + 100000 * 0.27);
    expect(r.total).toBeLessThan(500000 * 0.27);
    expect(r.marginalRate).toBe(0.27);
  });

  it("sınır değerler: 0, dilim sınırı ve 1 kuruş fazlası", () => {
    expect(progressiveTax(0, p26.incomeTax.value.wage).total).toBe(0);
    expect(progressiveTax(190000, p26.incomeTax.value.wage).marginalRate).toBe(0.15);
    expect(progressiveTax(190000.01, p26.incomeTax.value.wage).marginalRate).toBe(0.2);
  });
});

describe("calculateIncomeTax", () => {
  it("ücret dışı gelirde SGK ve asgari ücret istisnası uygulanmaz", () => {
    const r = calculateIncomeTax(p26, { annualGross: 1000000, incomeType: "serbest-meslek" });
    expect(r.taxBase).toBe(1000000);
    expect(r.totalTax).toBe(232500);
    expect(r.minWageExemption).toBe(0);
  });

  it("ücretlide asgari ücret kadar gelirin vergisi sıfırdır", () => {
    const r = calculateIncomeTax(p26, { annualGross: 33030 * 12, incomeType: "ucret" });
    expect(r.totalTax).toBe(0);
  });

  it("aynı gelir farklı yıl tarifesiyle farklı sonuç verir", () => {
    const a = calculateIncomeTax(p25, { annualGross: 960000, incomeType: "diger" });
    const b = calculateIncomeTax(p26, { annualGross: 960000, incomeType: "diger" });
    expect(a.year).toBe(2025);
    expect(b.year).toBe(2026);
    expect(a.totalTax).toBeGreaterThan(b.totalTax);
  });

  it("negatif girdiyi reddeder", () => {
    expect(() => calculateIncomeTax(p26, { annualGross: -1, incomeType: "diger" })).toThrow();
  });
});
