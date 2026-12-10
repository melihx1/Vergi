import { describe, expect, it } from "vitest";
import { ageColumn, ageOf, calculateMtv } from "@/lib/calc";
import { SEED_PARAMS } from "@/lib/params";
import { projectParams } from "@/lib/forecast";

const p26 = SEED_PARAMS[2026];

describe("MtvCalculator", () => {
  it("yaş model yılına göre hesaplanır ve doğru sütuna düşer", () => {
    expect(ageOf(2026, 2026)).toBe(1);
    expect(ageOf(2026, 2024)).toBe(3);
    expect(ageColumn(3)).toBe(0);
    expect(ageColumn(4)).toBe(1);
    expect(ageColumn(11)).toBe(2);
    expect(ageColumn(12)).toBe(3);
    expect(ageColumn(16)).toBe(4);
  });

  it("1.300 cm³ altı, 2024 model, değer dilimi 1", () => {
    const r = calculateMtv(p26, { vehicleType: "otomobil", powertrain: "icten-yanmali", modelYear: 2024, registeredAfter2018: true, engineCc: 1248, vehicleValue: 300000 });
    expect(r.ok && r.annual).toBe(5750);
    expect(r.ok && r.installment).toBe(2875);
  });

  it("taşıt değeri dilim sınırında üst dilime geçmez", () => {
    const at = calculateMtv(p26, { vehicleType: "otomobil", powertrain: "icten-yanmali", modelYear: 2024, registeredAfter2018: true, engineCc: 1200, vehicleValue: 309100 });
    const over = calculateMtv(p26, { vehicleType: "otomobil", powertrain: "icten-yanmali", modelYear: 2024, registeredAfter2018: true, engineCc: 1200, vehicleValue: 309101 });
    expect(at.ok && at.annual).toBe(5750);
    expect(over.ok && over.annual).toBe(6319);
  });

  it("2018 öncesi tescilde değer dilimi uygulanmaz", () => {
    const r = calculateMtv(p26, { vehicleType: "otomobil", powertrain: "icten-yanmali", modelYear: 2012, registeredAfter2018: false, engineCc: 1598 });
    expect(r.ok && r.ageColumn).toBe(3);
    expect(r.ok && r.annual).toBe(3077);
  });

  it("elektrikli otomobil kW'a göre satır seçer ve tarifenin 1/4'ünü uygular", () => {
    const r = calculateMtv(p26, { vehicleType: "otomobil", powertrain: "elektrikli", modelYear: 2025, registeredAfter2018: true, motorKw: 80, vehicleValue: 500000 });
    expect(r.ok && r.row.id).toBe("cc-1600");
    expect(r.ok && r.annual).toBe(11023 / 4);
  });

  it("doğrulanmamış tarife hücresinde sonuç üretmez", () => {
    const r = calculateMtv(p26, { vehicleType: "otomobil", powertrain: "icten-yanmali", modelYear: 2024, registeredAfter2018: true, engineCc: 2400, vehicleValue: 2000000 });
    expect(r.ok).toBe(false);
  });

  it("II sayılı tarife araçlarında hesaplama kapalı", () => {
    expect(calculateMtv(p26, { vehicleType: "motosiklet", powertrain: "icten-yanmali", modelYear: 2020, registeredAfter2018: true }).ok).toBe(false);
  });

  it("2027 tahmini tutar baz yıldan yüksek ve tahmin statüsünde", () => {
    const p27 = projectParams("yuksek");
    const r = calculateMtv(p27, { vehicleType: "otomobil", powertrain: "icten-yanmali", modelYear: 2025, registeredAfter2018: false, engineCc: 1300 });
    expect(r.ok && r.annual).toBe(Math.round(5750 * 1.2783));
    expect(r.ok && r.status).toBe("tahmin");
  });
});
