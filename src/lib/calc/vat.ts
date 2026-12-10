import { assertPositive, round2 } from "./common";

export type VatDirection = "haric-to-dahil" | "dahil-to-haric";

export interface VatLine {
  name?: string;
  amount: number;
  quantity?: number;
  rate: number;
  direction: VatDirection;
}

export interface VatLineResult {
  name: string;
  quantity: number;
  rate: number;
  net: number;
  vat: number;
  gross: number;
}

/** VatCalculator — KDV dahil/hariç dönüşümü ve çok satırlı toplama */
export function calculateVatLine(line: VatLine): VatLineResult {
  assertPositive(line.amount, "Tutar");
  if (line.rate < 0 || line.rate > 1) throw new Error("KDV oranı 0 ile 1 arasında olmalı");
  const q = line.quantity ?? 1;
  const unit = line.amount;
  let net: number, gross: number;
  if (line.direction === "haric-to-dahil") {
    net = unit * q;
    gross = net * (1 + line.rate);
  } else {
    gross = unit * q;
    net = gross / (1 + line.rate);
  }
  net = round2(net);
  gross = round2(gross);
  return { name: line.name ?? "Kalem", quantity: q, rate: line.rate, net, vat: round2(gross - net), gross };
}

export function calculateVatInvoice(lines: VatLine[]) {
  const rows = lines.map(calculateVatLine);
  const byRate = new Map<number, { net: number; vat: number }>();
  for (const r of rows) {
    const x = byRate.get(r.rate) ?? { net: 0, vat: 0 };
    x.net = round2(x.net + r.net);
    x.vat = round2(x.vat + r.vat);
    byRate.set(r.rate, x);
  }
  return {
    rows,
    byRate: [...byRate.entries()].sort((a, b) => a[0] - b[0]).map(([rate, v]) => ({ rate, ...v })),
    net: round2(rows.reduce((a, r) => a + r.net, 0)),
    vat: round2(rows.reduce((a, r) => a + r.vat, 0)),
    gross: round2(rows.reduce((a, r) => a + r.gross, 0)),
  };
}

/** Serbest meslek makbuzu: brüt ücret, %20 stopaj, KDV */
export function calculateSmm(gross: number, vatRate: number, withholdingRate: number) {
  assertPositive(gross, "Brüt ücret");
  const withholding = round2(gross * withholdingRate);
  const vat = round2(gross * vatRate);
  return { gross, withholding, netBeforeVat: round2(gross - withholding), vat, collected: round2(gross - withholding + vat) };
}
