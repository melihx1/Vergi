/**
 * Vergi parametreleri için ortak tipler.
 * Bütün parasal tutarlar TL cinsindendir. Oranlar ondalık (0.15 = %15) tutulur.
 */

/** Verinin güvenilirlik durumu. Arayüz bu alana göre rozet gösterir. */
export type DataStatus = "kesin" | "dogrulama-bekliyor" | "tahmin" | "eksik";

export interface SourceRef {
  title: string;
  url?: string;
  /** ISO tarih (YYYY-MM-DD) */
  date?: string;
}

export interface Bracket {
  /** Dilimin üst sınırı (kümülatif matrah). null = sınırsız son dilim */
  upTo: number | null;
  rate: number;
}

export interface Tracked<T> {
  value: T;
  status: DataStatus;
  source?: SourceRef;
  note?: string;
}

export interface MtvAgeRow {
  /** 1-3, 4-6, 7-11, 12-15, 16+ yaş sütunları */
  amounts: [number, number, number, number, number];
}

export interface MtvValueBand {
  /** Taşıt değeri üst sınırı (TL). null = sınırsız */
  upTo: number | null;
  amounts: [number, number, number, number, number] | null;
  status: DataStatus;
}

export interface MtvCcRow {
  id: string;
  label: string;
  minCc: number;
  maxCc: number | null;
  /** Elektrikli otomobillerde kullanılan motor gücü (kW) aralığı */
  minKw: number;
  maxKw: number | null;
  bands: MtvValueBand[];
}

export interface YearParams {
  year: number;
  /** Bu yılın tutarlarının genel durumu */
  status: DataStatus;
  /** Bu yıl tutarlarına uygulanan yeniden değerleme oranı (bir önceki yıl ilan edilen) */
  revaluationRate: Tracked<number>;
  /** Harç ve MTV'ye fiilen uygulanan artış (Cumhurbaşkanı kararıyla farklı olabilir) */
  feeIncreaseRate: Tracked<number>;
  incomeTax: Tracked<{ wage: Bracket[]; nonWage: Bracket[] }>;
  payroll: Tracked<{
    minWageGross: number;
    minWageNet: number;
    sgkEmployee: number;
    unemploymentEmployee: number;
    sgkEmployer: number;
    /** Hazine desteği / prim indirimi (puan, ondalık) — imalat dışı genel işverenler */
    sgkEmployerDiscount: number;
    sgkEmployerDiscountManufacturing: number;
    unemploymentEmployer: number;
    sgkCeilingMonthly: number;
    sgkFloorMonthly: number;
    stampRate: number;
    mealExemptionDaily: number;
  }>;
  vat: Tracked<{ rates: number[]; general: number }>;
  corporate: Tracked<{ standard: number; financial: number; minimumRate: number | null }>;
  rent: Tracked<{ residentialExemption: number; lumpSumExpenseRate: number; withholdingRate: number }>;
  capitalGains: Tracked<{ exemption: number; indexThreshold: number }>;
  freelance: Tracked<{ withholdingRate: number }>;
  stamp: Tracked<{ contractRate: number; leaseRate: number; payrollRate: number; receiptRate: number; maxPerDocument: number | null }>;
  deed: Tracked<{ buyerRate: number; sellerRate: number }>;
  property: Tracked<{
    rates: Record<"konut" | "isyeri" | "arsa" | "arazi", { normal: number; metropolitan: number }>;
  }>;
  inheritance: Tracked<{
    brackets: { upTo: number | null; inheritanceRate: number; giftRate: number }[];
    exemptionDescendantSpouse: number;
    exemptionSpouseNoChild: number;
    exemptionGift: number;
  }>;
  oiv: Tracked<{ rate: number }>;
  passport: Tracked<{ months: number | null; label: string; amount: number }[]>;
  license: Tracked<{ cls: string; label: string; amount: number }[]>;
  imei: Tracked<number>;
  exitFee: Tracked<number>;
  mtv: {
    status: DataStatus;
    source?: SourceRef;
    note?: string;
    /** 1.1.2018 ve sonrası ilk iktisap edilen otomobiller (I sayılı tarife) */
    cars: MtvCcRow[];
    /** Elektrikli otomobiller tarife tutarının bu oranında vergilendirilir */
    electricFactor: number;
  };
}
