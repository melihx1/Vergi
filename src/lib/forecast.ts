import forecastData from "@/data/forecast-2027.json";
import { SEED_PARAMS } from "./params";
import type { Bracket, YearParams } from "./types";

export type Scenario = "dusuk" | "orta" | "yuksek";
export const SCENARIOS: Scenario[] = ["dusuk", "orta", "yuksek"];
export type ForecastGroupId = "harc" | "gelir-vergisi" | "emlak" | "asgari-ucret";

export interface ForecastConfig {
  targetYear: number;
  baseYear: number;
  calculatedAt: string;
  revaluationRate: { value: number; status: string; source: { title: string; url?: string; date?: string } };
  scenarios: Record<Scenario, { label: string; description: string }>;
  groups: { id: ForecastGroupId; label: string; rates: Record<Scenario, number>; confidence: "dusuk" | "orta" | "yuksek"; basis: string }[];
  archive: unknown[];
}

export const FORECAST = forecastData as ForecastConfig;

export function groupRate(id: ForecastGroupId, s: Scenario, cfg: ForecastConfig = FORECAST) {
  return cfg.groups.find((g) => g.id === id)!.rates[s];
}

/** GVK tarifesinde dilim sınırları genellikle 1.000 TL'ye (büyük dilimlerde 100.000 TL'ye) yuvarlanır. */
function roundBracket(n: number) {
  if (n >= 1_000_000) return Math.round(n / 100_000) * 100_000;
  return Math.round(n / 1000) * 1000;
}
const r2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Baz yıl parametrelerinden tahmini yıl parametreleri üretir.
 * Üretilen bütün alanlar "tahmin" statüsündedir; resmî tutar açıklandığında
 * yönetim panelinden kesinleşmiş kayıtla değiştirilir.
 */
export function projectParams(s: Scenario, base: YearParams = SEED_PARAMS[FORECAST.baseYear], cfg: ForecastConfig = FORECAST): YearParams {
  const fee = 1 + groupRate("harc", s, cfg);
  const gv = 1 + groupRate("gelir-vergisi", s, cfg);
  const mw = 1 + groupRate("asgari-ucret", s, cfg);
  const scale = (br: Bracket[]) => br.map((b) => ({ ...b, upTo: b.upTo == null ? null : roundBracket(b.upTo * gv) }));
  const T = "tahmin" as const;
  const note = `${cfg.scenarios[s].label} senaryosuna göre tahmini değerdir.`;
  const pay = base.payroll.value;
  const mwGross = r2(pay.minWageGross * mw);
  return {
    ...base,
    year: cfg.targetYear,
    status: T,
    revaluationRate: { value: cfg.revaluationRate.value, status: "kesin", source: cfg.revaluationRate.source },
    feeIncreaseRate: { value: fee - 1, status: T, note },
    incomeTax: { value: { wage: scale(base.incomeTax.value.wage), nonWage: scale(base.incomeTax.value.nonWage) }, status: T, note },
    payroll: {
      value: {
        ...pay,
        minWageGross: mwGross,
        minWageNet: r2(mwGross * (1 - pay.sgkEmployee - pay.unemploymentEmployee)),
        sgkCeilingMonthly: r2(pay.sgkCeilingMonthly * mw),
        sgkFloorMonthly: mwGross,
        mealExemptionDaily: Math.round(pay.mealExemptionDaily * gv),
      },
      status: T,
      note,
    },
    rent: { ...base.rent, value: { ...base.rent.value, residentialExemption: roundBracket(base.rent.value.residentialExemption * gv) }, status: T, note },
    capitalGains: { ...base.capitalGains, value: { ...base.capitalGains.value, exemption: roundBracket(base.capitalGains.value.exemption * gv) }, status: T },
    passport: { ...base.passport, value: base.passport.value.map((x) => ({ ...x, amount: r2(x.amount * fee) })), status: T, note },
    license: { ...base.license, value: base.license.value.map((x) => ({ ...x, amount: r2(x.amount * fee) })), status: T, note },
    imei: { value: r2(base.imei.value * fee), status: T, note },
    exitFee: { value: r2(base.exitFee.value * fee), status: T, note },
    inheritance: {
      ...base.inheritance,
      value: {
        ...base.inheritance.value,
        brackets: base.inheritance.value.brackets.map((b) => ({ ...b, upTo: b.upTo == null ? null : roundBracket(b.upTo * gv) })),
        exemptionDescendantSpouse: Math.round(base.inheritance.value.exemptionDescendantSpouse * gv),
        exemptionSpouseNoChild: Math.round(base.inheritance.value.exemptionSpouseNoChild * gv),
        exemptionGift: Math.round(base.inheritance.value.exemptionGift * gv),
      },
      status: T,
    },
    mtv: {
      ...base.mtv,
      status: T,
      note,
      cars: base.mtv.cars.map((row) => ({
        ...row,
        bands: row.bands.map((b) => ({
          upTo: b.upTo == null ? null : Math.round((b.upTo * fee) / 100) * 100,
          amounts: b.amounts ? (b.amounts.map((a) => Math.round(a * fee)) as [number, number, number, number, number]) : null,
          status: b.amounts ? T : b.status,
        })),
      })),
    },
  };
}

export interface ForecastCard {
  id: string;
  title: string;
  group: ForecastGroupId;
  unit: "TL" | "TL/yıl";
  current: number;
  href: string;
  note?: string;
}

export function forecastCards(base: YearParams = SEED_PARAMS[FORECAST.baseYear]): ForecastCard[] {
  const cards: ForecastCard[] = [];
  const mtvRow = base.mtv.cars[0]?.bands[0]?.amounts;
  if (mtvRow) cards.push({ id: "mtv-1300", title: "MTV · 1.300 cm³ altı, 1-3 yaş", group: "harc", unit: "TL/yıl", current: mtvRow[0], href: "/mtv-hesaplama-2027", note: "Taşıt değeri en düşük dilim" });
  const mtv16 = base.mtv.cars[1]?.bands[0]?.amounts;
  if (mtv16) cards.push({ id: "mtv-1600", title: "MTV · 1.301–1.600 cm³, 1-3 yaş", group: "harc", unit: "TL/yıl", current: mtv16[0], href: "/mtv-hesaplama-2027" });
  for (const ps of base.passport.value) cards.push({ id: `pasaport-${ps.label}`, title: `Pasaport harcı · ${ps.label}`, group: "harc", unit: "TL", current: ps.amount, href: "/pasaport-harci-hesaplama-2027" });
  for (const l of base.license.value) cards.push({ id: `ehliyet-${l.cls}`, title: `Sürücü belgesi harcı · ${l.label}`, group: "harc", unit: "TL", current: l.amount, href: "/ehliyet-harci-hesaplama-2027" });
  cards.push({ id: "imei", title: "Yurt dışı telefon kayıt (IMEI) harcı", group: "harc", unit: "TL", current: base.imei.value, href: "/telefon-imei-kayit-harci-2027" });
  cards.push({ id: "cikis", title: "Yurt dışı çıkış harcı", group: "harc", unit: "TL", current: base.exitFee.value, href: "/2027-vergi-artislari" });
  cards.push({ id: "gv-1", title: "Gelir vergisi 1. dilim üst sınırı", group: "gelir-vergisi", unit: "TL", current: base.incomeTax.value.wage[0].upTo!, href: "/gelir-vergisi-hesaplama-2027" });
  cards.push({ id: "gv-2", title: "Gelir vergisi 2. dilim üst sınırı", group: "gelir-vergisi", unit: "TL", current: base.incomeTax.value.wage[1].upTo!, href: "/gelir-vergisi-hesaplama-2027" });
  cards.push({ id: "kira", title: "Konut kira geliri istisnası", group: "gelir-vergisi", unit: "TL", current: base.rent.value.residentialExemption, href: "/kira-geliri-vergisi-hesaplama-2027" });
  cards.push({ id: "asgari", title: "Brüt asgari ücret (varsayım)", group: "asgari-ucret", unit: "TL", current: base.payroll.value.minWageGross, href: "/maas-hesaplama-2027" });
  return cards;
}
