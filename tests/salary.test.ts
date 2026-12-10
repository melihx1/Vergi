import { describe, expect, it } from "vitest";
import { calculateSalary, grossFromNet } from "@/lib/calc";
import { SEED_PARAMS } from "@/lib/params";

const p26 = SEED_PARAMS[2026];
const p25 = SEED_PARAMS[2025];

describe("SalaryCalculator", () => {
  it("2026 asgari ücret: net 28.075,50 TL, GV ve DV sıfır (her ay)", () => {
    const r = calculateSalary(p26, { monthlyGross: 33030 });
    for (const m of r.months) {
      expect(m.net).toBe(28075.5);
      expect(m.incomeTax).toBe(0);
      expect(m.stampTax).toBe(0);
    }
  });

  it("2025 asgari ücret: net 22.104,67 TL", () => {
    const r = calculateSalary(p25, { monthlyGross: 26005.5 });
    expect(r.months[0].net).toBeCloseTo(22104.67, 2);
    expect(r.months[11].net).toBeCloseTo(22104.67, 2);
  });

  it("100.000 TL brüt — Ocak bordrosu elle hesaplanan değerle eşleşir", () => {
    const m = calculateSalary(p26, { monthlyGross: 100000 }).months[0];
    expect(m.sgkEmployee).toBe(14000);
    expect(m.unemploymentEmployee).toBe(1000);
    expect(m.incomeTaxBase).toBe(85000);
    expect(m.incomeTaxCalculated).toBe(12750);
    expect(m.minWageIncomeTaxExemption).toBe(4211.33);
    expect(m.incomeTax).toBe(8538.67);
    expect(m.stampTax).toBe(508.3);
    expect(m.net).toBe(75953.03);
  });

  it("kümülatif matrah dilim değiştirince net ücret düşer", () => {
    const r = calculateSalary(p26, { monthlyGross: 100000 });
    // 85.000 × 3 = 255.000 > 190.000: Mart ayında %20 dilimine geçilir
    expect(r.months[2].bracketRate).toBe(0.2);
    expect(r.months[2].net).toBeLessThan(r.months[0].net);
    expect(r.months[11].net).toBeLessThan(r.months[2].net);
  });

  it("SGK tavanı aşıldığında prim tavandan hesaplanır", () => {
    const m = calculateSalary(p26, { monthlyGross: 400000 }).months[0];
    expect(m.sgkBase).toBe(297270);
    expect(m.sgkEmployee).toBe(41617.8);
  });

  it("işveren maliyeti teşvik türüne göre değişir", () => {
    const none = calculateSalary(p26, { monthlyGross: 33030, incentive: "yok" }).months[0];
    const gen = calculateSalary(p26, { monthlyGross: 33030, incentive: "genel" }).months[0];
    const imalat = calculateSalary(p26, { monthlyGross: 33030, incentive: "imalat" }).months[0];
    expect(none.employerCost).toBe(40874.63);
    expect(gen.employerCost).toBe(40214.03);
    expect(imalat.employerCost).toBe(39223.13);
  });

  it("netten brüte ters hesap tutarlıdır", () => {
    const g = grossFromNet(p26, 50000);
    const net = calculateSalary(p26, { monthlyGross: g }).months[0].net;
    expect(Math.abs(net - 50000)).toBeLessThan(0.02);
  });
});
