import type { DataStatus, MtvCcRow, YearParams } from "../types";
import { CalcInputError, round2 } from "./common";

export type VehicleType = "otomobil" | "motosiklet" | "minibus" | "kamyonet" | "otobus" | "kamyon";
export type Powertrain = "icten-yanmali" | "hibrit" | "elektrikli";

export interface MtvInput {
  vehicleType: VehicleType;
  powertrain: Powertrain;
  /** Model yılı — araç yaşı model yılına göre bulunur (model yılı = vergi yılı ise 1 yaş) */
  modelYear: number;
  /** İlk tescil / iktisap 1.1.2018 ve sonrası mı (taşıt değeri dilimleri yalnızca bunlara uygulanır) */
  registeredAfter2018: boolean;
  engineCc?: number;
  /** Elektrikli araçlarda motor gücü (kW) */
  motorKw?: number;
  /** İlk iktisaptaki taşıt değeri (ÖTV matrahı) */
  vehicleValue?: number;
}

export const AGE_COLUMNS = ["1-3 yaş", "4-6 yaş", "7-11 yaş", "12-15 yaş", "16 ve yukarı"] as const;

export function ageOf(taxYear: number, modelYear: number) {
  return Math.max(1, taxYear - modelYear + 1);
}
export function ageColumn(age: number): number {
  if (age <= 3) return 0;
  if (age <= 6) return 1;
  if (age <= 11) return 2;
  if (age <= 15) return 3;
  return 4;
}

export type MtvResult =
  | {
      ok: true;
      year: number;
      age: number;
      ageColumn: number;
      row: MtvCcRow;
      bandIndex: number;
      bandLabel: string;
      tariffAmount: number;
      electricFactor: number | null;
      annual: number;
      installment: number;
      status: DataStatus;
      byAge: (number | null)[];
    }
  | { ok: false; year: number; reason: string; status: DataStatus };

function bandLabel(row: MtvCcRow, i: number) {
  const fmt = (n: number) => n.toLocaleString("tr-TR");
  const b = row.bands[i];
  const prev = i > 0 ? row.bands[i - 1].upTo : null;
  if (row.bands.length === 1) return "Tek tarife";
  if (b.upTo == null) return `Taşıt değeri ${fmt(prev!)} TL'yi aşan`;
  if (prev == null) return `Taşıt değeri ${fmt(b.upTo)} TL'yi aşmayan`;
  return `Taşıt değeri ${fmt(prev)} – ${fmt(b.upTo)} TL`;
}

/** MtvCalculator — 197 sayılı MTV Kanunu (I) sayılı tarife */
export function calculateMtv(p: YearParams, input: MtvInput): MtvResult {
  const mtv = p.mtv;
  if (input.vehicleType !== "otomobil") {
    return {
      ok: false, year: p.year, status: "eksik",
      reason: "Motosiklet, minibüs, kamyonet, otobüs ve kamyon (II sayılı tarife) tutarları resmî metinden doğrulanmadığı için bu araç türünde hesaplama henüz yayında değil.",
    };
  }
  if (!mtv.cars.length) return { ok: false, year: p.year, status: "eksik", reason: `${p.year} yılı MTV tarifesi veri setinde bulunmuyor.` };
  if (input.modelYear > p.year + 1 || input.modelYear < 1950) throw new CalcInputError("Model yılı geçersiz");

  const electric = input.powertrain === "elektrikli";
  let row: MtvCcRow | undefined;
  if (electric) {
    const kw = input.motorKw;
    if (!kw || kw <= 0) throw new CalcInputError("Elektrikli araçlarda motor gücü (kW) gerekli");
    row = mtv.cars.find((r) => kw >= r.minKw && (r.maxKw == null || kw <= r.maxKw));
  } else {
    const cc = input.engineCc;
    if (!cc || cc <= 0) throw new CalcInputError("Motor silindir hacmi (cm³) gerekli");
    row = mtv.cars.find((r) => cc >= r.minCc && (r.maxCc == null || cc <= r.maxCc));
  }
  if (!row) throw new CalcInputError("Uygun tarife satırı bulunamadı");

  let bandIndex = 0;
  if (input.registeredAfter2018) {
    const v = input.vehicleValue;
    if (v == null || v <= 0) throw new CalcInputError("1.1.2018 sonrası tescilli araçlarda taşıt değeri gerekli");
    bandIndex = row.bands.findIndex((b) => b.upTo == null || v <= b.upTo);
  }
  const band = row.bands[bandIndex];
  const age = ageOf(p.year, input.modelYear);
  const col = ageColumn(age);
  if (!band.amounts) {
    return {
      ok: false, year: p.year, status: "eksik",
      reason: `${row.label} / ${bandLabel(row, bandIndex)} hücresinin ${p.year} tutarı resmî kaynaktan doğrulanmadığı için hesaplama yapılmadı.`,
    };
  }
  const tariffAmount = band.amounts[col];
  const factor = electric ? mtv.electricFactor : null;
  const annual = round2(tariffAmount * (factor ?? 1));
  return {
    ok: true, year: p.year, age, ageColumn: col, row, bandIndex, bandLabel: bandLabel(row, bandIndex),
    tariffAmount, electricFactor: factor, annual, installment: round2(annual / 2), status: band.status,
    byAge: band.amounts.map((a) => round2(a * (factor ?? 1))),
  };
}
