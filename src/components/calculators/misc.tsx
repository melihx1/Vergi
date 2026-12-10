"use client";
import * as React from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  calculateCapitalGains, calculateCorporateTax, calculateDeedFee, calculateFreelanceTax, calculateInheritanceTax, calculateOiv,
  calculateOtv, calculatePropertyTax, calculateRentTax, calculateSmm, calculateStampTax, calculateVatInvoice, type PropertyKind, type StampDoc, type VatDirection,
} from "@/lib/calc";
import { FORECAST, groupRate } from "@/lib/forecast";
import type { YearParams } from "@/lib/types";
import { fmtPct, fmtPermille, fmtTL, cn, pc } from "@/lib/utils";
import { Button, Check, Field, Notice, Row, Segmented, Select, SourceLine, Stat, StatusBadge, inputClass } from "../ui/primitives";
import { NumberInput } from "../ui/number-input";
import { BracketBars } from "./income-tax";
import { CalcLayout, Disclaimer, Empty, ResultHeader, YearSelect, resolveParams, useShareableState, type CalcProps } from "./shared";

const base = String(FORECAST.baseYear);
function safe<T>(fn: () => T): T | null { try { return fn(); } catch { return null; } }
function YearField({ params, value, onChange, includeForecast = true }: { params: CalcProps["params"]; value: string; onChange: (v: string) => void; includeForecast?: boolean }) {
  return <Field label="Vergi yılı" htmlFor="yil"><YearSelect id="yil" map={params} value={value} onChange={onChange} includeForecast={includeForecast} /></Field>;
}

/* ================= KDV ================= */
interface Line { id: number; name: string; amount: number | null; qty: number; rate: number }
export function VatCalculator({ params, invoiceMode }: CalcProps & { invoiceMode?: boolean }) {
  const p = params[FORECAST.baseYear];
  const [s, set] = useShareableState({ tutar: 1000 as number | null, oran: 0.2, yon: "haric-to-dahil" });
  const [lines, setLines] = React.useState<Line[]>([{ id: 1, name: "Ürün / hizmet 1", amount: 1500, qty: 2, rate: 0.2 }, { id: 2, name: "Ürün / hizmet 2", amount: 400, qty: 1, rate: 0.1 }]);
  const [multi, setMulti] = React.useState(!!invoiceMode);
  const r = safe(() => (multi
    ? calculateVatInvoice(lines.filter((l) => l.amount).map((l) => ({ name: l.name, amount: l.amount!, quantity: l.qty, rate: l.rate, direction: s.yon as VatDirection })))
    : calculateVatInvoice(s.tutar ? [{ amount: s.tutar, rate: s.oran, direction: s.yon as VatDirection }] : [])));
  const rates = p.vat.value.rates;
  return (
    <CalcLayout
      form={
        <>
          <Field label="Hesaplama türü">
            <Segmented value={multi ? "coklu" : "tek"} onChange={(v) => setMulti(v === "coklu")} options={[{ value: "tek", label: "Tek tutar" }, { value: "coklu", label: "Çok kalemli fatura" }]} />
          </Field>
          <Field label="Girilen tutar">
            <Segmented value={s.yon} onChange={(v) => set("yon", v)} options={[{ value: "haric-to-dahil", label: "KDV hariç" }, { value: "dahil-to-haric", label: "KDV dahil" }]} />
          </Field>
          {!multi ? (
            <>
              <Field label={s.yon === "haric-to-dahil" ? "KDV hariç tutar" : "KDV dahil tutar"} htmlFor="tutar"><NumberInput id="tutar" value={s.tutar} onChange={(v) => set("tutar", v)} /></Field>
              <Field label="KDV oranı">
                <Segmented value={s.oran} onChange={(v) => set("oran", v)} options={rates.map((x) => ({ value: x, label: `%${pc(x)}` }))} />
              </Field>
            </>
          ) : (
            <div className="space-y-3">
              {lines.map((l, i) => (
                <div key={l.id} className="space-y-2 rounded-md border p-3">
                  <div className="flex items-center gap-2">
                    <input aria-label="Kalem adı" className={cn(inputClass, "h-9 text-sm")} value={l.name} onChange={(e) => setLines(lines.map((x) => (x.id === l.id ? { ...x, name: e.target.value } : x)))} />
                    <button type="button" aria-label="Kalemi sil" className="grid h-9 w-9 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-muted" onClick={() => setLines(lines.filter((x) => x.id !== l.id))}><Trash2 className="h-4 w-4" /></button>
                  </div>
                  <div className="grid grid-cols-[1fr_72px_88px] gap-2">
                    <NumberInput ariaLabel={`${i + 1}. kalem birim fiyat`} value={l.amount} onChange={(v) => setLines(lines.map((x) => (x.id === l.id ? { ...x, amount: v } : x)))} />
                    <input aria-label="Adet" type="number" min={1} className={cn(inputClass, "px-2")} value={l.qty} onChange={(e) => setLines(lines.map((x) => (x.id === l.id ? { ...x, qty: Math.max(1, Number(e.target.value) || 1) } : x)))} />
                    <Select aria-label="KDV oranı" className="px-2" value={l.rate} onChange={(e) => setLines(lines.map((x) => (x.id === l.id ? { ...x, rate: Number(e.target.value) } : x)))}>
                      {rates.map((x) => <option key={x} value={x}>%{pc(x)}</option>)}
                    </Select>
                  </div>
                </div>
              ))}
              <Button variant="outline" size="sm" type="button" onClick={() => setLines([...lines, { id: Date.now(), name: `Ürün / hizmet ${lines.length + 1}`, amount: null, qty: 1, rate: 0.2 }])}><Plus className="h-4 w-4" /> Kalem ekle</Button>
            </div>
          )}
          <SourceLine source={p.vat.source} />
        </>
      }
      result={
        !r || !r.rows.length ? <Empty>Tutar girin.</Empty> : (
          <>
            <ResultHeader title="KDV" params={p} summary={`${fmtTL(r.net)} + KDV ${fmtTL(r.vat)} = ${fmtTL(r.gross)}`} />
            <div className="grid gap-3 sm:grid-cols-3">
              <Stat label="KDV hariç" value={fmtTL(r.net)} />
              <Stat emphasis label="KDV tutarı" value={fmtTL(r.vat)} />
              <Stat label="KDV dahil" value={fmtTL(r.gross)} />
            </div>
            {multi && (
              <div className="overflow-x-auto rounded-md border">
                <table className="w-full min-w-[480px] text-sm tnum">
                  <thead className="bg-muted/60 text-xs text-muted-foreground"><tr><th className="px-3 py-2 text-left font-medium">Kalem</th><th className="px-3 py-2 text-right font-medium">Adet</th><th className="px-3 py-2 text-right font-medium">Oran</th><th className="px-3 py-2 text-right font-medium">Matrah</th><th className="px-3 py-2 text-right font-medium">KDV</th><th className="px-3 py-2 text-right font-medium">Toplam</th></tr></thead>
                  <tbody>{r.rows.map((x, i) => <tr key={i} className="border-t"><td className="px-3 py-2">{x.name}</td><td className="px-3 py-2 text-right">{x.quantity}</td><td className="px-3 py-2 text-right">%{pc(x.rate)}</td><td className="px-3 py-2 text-right">{fmtTL(x.net)}</td><td className="px-3 py-2 text-right">{fmtTL(x.vat)}</td><td className="px-3 py-2 text-right">{fmtTL(x.gross)}</td></tr>)}</tbody>
                </table>
              </div>
            )}
            <div className="rounded-md border px-4">
              {r.byRate.map((b) => <Row key={b.rate} label={`%${pc(b.rate)} KDV — matrah ${fmtTL(b.net)}`} value={fmtTL(b.vat)} />)}
              <Row label="Toplam KDV" value={fmtTL(r.vat)} strong />
            </div>
            <Disclaimer params={p} />
          </>
        )
      }
    />
  );
}

/* ================= Fatura + SMM ================= */
export function InvoiceCalculator({ params }: CalcProps) {
  const p = params[FORECAST.baseYear];
  const [s, set] = useShareableState({ brut: 20000 as number | null, kdv: 0.2, stopaj: true });
  const r = s.brut ? calculateSmm(s.brut, s.kdv, s.stopaj ? p.freelance.value.withholdingRate : 0) : null;
  return (
    <div className="space-y-6">
      <CalcLayout
        form={
          <>
            <h3 className="text-sm font-semibold">Serbest meslek makbuzu (SMM)</h3>
            <Field label="Brüt ücret" htmlFor="brut"><NumberInput id="brut" value={s.brut} onChange={(v) => set("brut", v)} /></Field>
            <Field label="KDV oranı"><Segmented value={s.kdv} onChange={(v) => set("kdv", v)} options={p.vat.value.rates.map((x) => ({ value: x, label: `%${pc(x)}` }))} /></Field>
            <Check checked={s.stopaj} onChange={(v) => set("stopaj", v)} label="Stopaj kesilsin (%20)" hint="Makbuz bir işletmeye/kuruma düzenleniyorsa stopaj kesilir. Bireylere düzenlenen makbuzda stopaj yoktur." />
          </>
        }
        result={
          !r ? <Empty>Brüt ücreti girin.</Empty> : (
            <>
              <ResultHeader title="SMM" params={p} summary={`${fmtTL(r.gross)} brüt → tahsil ${fmtTL(r.collected)}`} />
              <div className="grid gap-3 sm:grid-cols-2"><Stat emphasis label="Tahsil edilecek tutar" value={fmtTL(r.collected)} /><Stat label="Net ücret (KDV hariç)" value={fmtTL(r.netBeforeVat)} /></div>
              <div className="rounded-md border px-4">
                <Row label="Brüt ücret" value={fmtTL(r.gross)} />
                <Row label="Gelir vergisi stopajı" value={`− ${fmtTL(r.withholding)}`} />
                <Row label="Net ücret" value={fmtTL(r.netBeforeVat)} />
                <Row label={`KDV (%${pc(s.kdv)})`} value={`+ ${fmtTL(r.vat)}`} />
                <Row label="Tahsil edilen" value={fmtTL(r.collected)} strong />
              </div>
              <Disclaimer params={p} />
            </>
          )
        }
      />
      <div>
        <h2 className="mb-3 text-lg font-semibold">Çok kalemli fatura KDV hesaplama</h2>
        <VatCalculator params={params} invoiceMode />
      </div>
    </div>
  );
}

/* ================= Emlak vergisi ================= */
export function PropertyTaxCalculator({ params }: CalcProps) {
  const [s, set] = useShareableState({ yil: base, tur: "konut", bsehir: true, deger: 2500000 as number | null, hisse: 100, muaf: false, il: "" });
  const p = resolveParams(params, s.yil);
  const r = safe(() => s.deger ? calculatePropertyTax(p, { kind: s.tur as PropertyKind, metropolitan: s.bsehir, taxValue: s.deger, share: s.hisse / 100, singleHomeExemption: s.muaf }) : null);
  const next = p.status !== "tahmin" && r ? ["dusuk", "orta", "yuksek"].map((sc) => ({ sc, v: r.annual * (1 + groupRate("emlak", sc as "dusuk")) })) : [];
  return (
    <CalcLayout
      form={
        <>
          <YearField params={params} value={s.yil} onChange={(v) => set("yil", v)} includeForecast={false} />
          <Field label="Taşınmaz türü" htmlFor="tur">
            <Select id="tur" value={s.tur} onChange={(e) => set("tur", e.target.value)}>
              <option value="konut">Konut (mesken)</option><option value="isyeri">İşyeri / diğer bina</option><option value="arsa">Arsa</option><option value="arazi">Arazi</option>
            </Select>
          </Field>
          <Field label="Şehir / ilçe (isteğe bağlı)" htmlFor="il" hint="Oranı belirleyen, taşınmazın büyükşehir belediyesi sınırları içinde olup olmamasıdır.">
            <input id="il" className={inputClass} placeholder="Örn. İstanbul / Kadıköy" value={s.il} onChange={(e) => set("il", e.target.value)} />
          </Field>
          <Field label="Belediye"><Segmented value={s.bsehir ? "b" : "d"} onChange={(v) => set("bsehir", v === "b")} options={[{ value: "b", label: "Büyükşehir" }, { value: "d", label: "Diğer belediye" }]} /></Field>
          <Field label="Vergiye esas değer" htmlFor="deger" hint="Belediyenin emlak servisinden veya e-Devlet'ten öğrenebilirsiniz; piyasa değeri değildir."><NumberInput id="deger" value={s.deger} onChange={(v) => set("deger", v)} /></Field>
          <Field label="Hisse oranı" htmlFor="hisse"><NumberInput id="hisse" value={s.hisse} onChange={(v) => set("hisse", Math.min(100, v ?? 100))} suffix="%" /></Field>
          {s.tur === "konut" && <Check checked={s.muaf} onChange={(v) => set("muaf", v)} label="Tek konut muafiyeti şartlarını taşıyorum" hint="Brüt 200 m²'yi aşmayan tek konutu olan emekli, engelli, gazi, şehit yakını veya geliri olmayanlar." />}
          <SourceLine source={p.property.source} />
        </>
      }
      result={
        !r ? <Empty>Vergi değerini girin.</Empty> : (
          <>
            <ResultHeader title="Emlak vergisi" params={p} summary={`${fmtTL(r.base)} değer → ${fmtTL(r.annual)}/yıl`} />
            <div className="grid gap-3 sm:grid-cols-3">
              <Stat emphasis label="Yıllık emlak vergisi" value={fmtTL(r.annual)} sub={r.exempt ? "Muafiyet uygulandı" : undefined} />
              <Stat label="1. taksit (Mayıs)" value={fmtTL(r.installment)} />
              <Stat label="2. taksit (Kasım)" value={fmtTL(r.installment)} />
            </div>
            <div className="rounded-md border px-4">
              <Row label="Hisseye düşen vergi değeri" value={fmtTL(r.base)} />
              <Row label="Uygulanan oran" value={`${fmtPermille(r.rate)} (${s.bsehir ? "büyükşehir" : "diğer belediye"})`} />
              <Row label={s.bsehir ? "Diğer belediyede olsaydı" : "Büyükşehirde olsaydı"} value={`${fmtTL(r.alternativeAnnual)} (${fmtPermille(r.otherRate)})`} muted />
            </div>
            {next.length > 0 && (
              <div className="rounded-md border bg-muted/30 p-4">
                <div className="mb-3 flex items-center gap-2"><h3 className="text-sm font-semibold">{FORECAST.targetYear} tahmini</h3><StatusBadge status="tahmin" /></div>
                <div className="grid grid-cols-3 gap-2">{next.map((x) => <div key={x.sc} className="rounded-md border bg-surface p-3"><div className="text-[11px] text-muted-foreground">{FORECAST.scenarios[x.sc as "dusuk"].label}</div><div className="mt-1 text-sm font-semibold tnum">{fmtTL(x.v)}</div></div>)}</div>
                <p className="mt-2 text-xs text-muted-foreground">Vergi değerinin yeniden değerleme oranının yarısı (%13,9) veya tamamı (%27,83) kadar artacağı varsayılmıştır.</p>
              </div>
            )}
            <Disclaimer params={p} extra={<Notice tone="info">Değerli konut vergisi (yüksek değerli konutlar için ayrı vergi) bu hesaplamaya dahil değildir.</Notice>} />
          </>
        )
      }
    />
  );
}

/* ================= Kurumlar vergisi ================= */
export function CorporateTaxCalculator({ params }: CalcProps) {
  const [s, set] = useShareableState({ yil: base, kar: 5000000 as number | null, kkeg: 0 as number | null, istisna: 0 as number | null, zarar: 0 as number | null, gecici: 0 as number | null, finans: false });
  const p = resolveParams(params, s.yil);
  const r = s.kar ? calculateCorporateTax(p, { commercialProfit: s.kar, nonDeductible: s.kkeg ?? 0, exemptions: s.istisna ?? 0, carriedLosses: s.zarar ?? 0, prepaidTax: s.gecici ?? 0, financialSector: s.finans }) : null;
  return (
    <CalcLayout
      form={
        <>
          <YearField params={params} value={s.yil} onChange={(v) => set("yil", v)} includeForecast={false} />
          <Field label="Ticari bilanço kârı" htmlFor="kar"><NumberInput id="kar" value={s.kar} onChange={(v) => set("kar", v)} /></Field>
          <Field label="Kanunen kabul edilmeyen giderler (KKEG)" htmlFor="kkeg"><NumberInput id="kkeg" value={s.kkeg} onChange={(v) => set("kkeg", v)} /></Field>
          <Field label="İndirim ve istisnalar" htmlFor="ist"><NumberInput id="ist" value={s.istisna} onChange={(v) => set("istisna", v)} /></Field>
          <Field label="Geçmiş yıl zararları" htmlFor="zarar"><NumberInput id="zarar" value={s.zarar} onChange={(v) => set("zarar", v)} /></Field>
          <Field label="Ödenen geçici vergiler" htmlFor="gec"><NumberInput id="gec" value={s.gecici} onChange={(v) => set("gecici", v)} /></Field>
          <Check checked={s.finans} onChange={(v) => set("finans", v)} label="Banka / finans kuruluşu (%30)" />
          <SourceLine source={p.corporate.source} note={p.corporate.note} />
        </>
      }
      result={
        !r ? <Empty>Kâr tutarını girin.</Empty> : (
          <>
            <ResultHeader title="Kurumlar vergisi" params={p} summary={`${fmtTL(s.kar!)} kâr → ${fmtTL(r.tax)}`} />
            <div className="grid gap-3 sm:grid-cols-3">
              <Stat emphasis label="Hesaplanan kurumlar vergisi" value={fmtTL(r.tax)} />
              <Stat label={r.payable >= 0 ? "Ödenecek (geçici vergi mahsubu sonrası)" : "İade / mahsup edilecek"} value={fmtTL(Math.abs(r.payable))} />
              <Stat label="Ticari kâra göre efektif oran" value={fmtPct(r.effectiveRate)} />
            </div>
            <div className="rounded-md border px-4">
              <Row label="Kurumlar vergisi matrahı" value={fmtTL(r.base)} />
              <Row label={`Genel hesaplama (%${pc(r.rate)})`} value={fmtTL(r.regularTax)} />
              {r.minimumRate != null && <Row label={`Yurt içi asgari kurumlar vergisi (%${pc(r.minimumRate)})`} value={fmtTL(r.minimumTax)} />}
              <Row label="Esas alınan" value={r.minimumApplied ? "Asgari kurumlar vergisi" : "Genel hesaplama"} strong />
            </div>
            <Disclaimer params={p} extra={<Notice tone="info">Asgari vergi matrahından düşülebilen istisnalar (ör. iştirak kazançları, yatırım indirimi) dikkate alınmamıştır; sonuç ön değerlendirmedir.</Notice>} />
          </>
        )
      }
    />
  );
}

/* ================= Serbest meslek ================= */
export function FreelanceCalculator({ params }: CalcProps) {
  const [s, set] = useShareableState({ yil: base, hasilat: 1500000 as number | null, gider: 300000 as number | null, stopaj: 0 as number | null });
  const p = resolveParams(params, s.yil);
  const r = s.hasilat ? calculateFreelanceTax(p, { revenue: s.hasilat, expenses: s.gider ?? 0, withheld: s.stopaj ?? 0 }) : null;
  return (
    <CalcLayout
      form={
        <>
          <YearField params={params} value={s.yil} onChange={(v) => set("yil", v)} />
          <Field label="Yıllık hasılat (brüt)" htmlFor="h"><NumberInput id="h" value={s.hasilat} onChange={(v) => set("hasilat", v)} /></Field>
          <Field label="Mesleki giderler" htmlFor="g"><NumberInput id="g" value={s.gider} onChange={(v) => set("gider", v)} /></Field>
          <Field label="Yıl içinde kesilen stopaj" htmlFor="st" hint="Kurumlara düzenlediğiniz makbuzlarda kesilen %20 stopaj toplamı."><NumberInput id="st" value={s.stopaj} onChange={(v) => set("stopaj", v)} /></Field>
          <SourceLine source={p.incomeTax.source} />
        </>
      }
      result={
        !r ? <Empty>Hasılatı girin.</Empty> : (
          <>
            <ResultHeader title="Serbest meslek kazancı" params={p} summary={`${fmtTL(r.base)} kazanç → ${fmtTL(r.tax)}`} />
            <div className="grid gap-3 sm:grid-cols-3">
              <Stat emphasis label="Hesaplanan gelir vergisi" value={fmtTL(r.tax)} />
              <Stat label={r.payable >= 0 ? "Ödenecek (stopaj sonrası)" : "İade edilecek"} value={fmtTL(Math.abs(r.payable))} />
              <Stat label="Hasılata göre efektif oran" value={fmtPct(r.effectiveRate)} />
            </div>
            <BracketBars slices={r.progressive.slices} total={r.progressive.total} />
            <Disclaimer params={p} />
          </>
        )
      }
    />
  );
}

/* ================= Kira geliri ================= */
export function RentCalculator({ params }: CalcProps) {
  const [s, set] = useShareableState({ yil: base, kira: 500000 as number | null, tur: "konut", yontem: "goturu", gider: 0 as number | null, istisna: true, stopaj: 0 as number | null });
  const p = resolveParams(params, s.yil);
  const r = s.kira ? calculateRentTax(p, { annualRent: s.kira, residential: s.tur === "konut", method: s.yontem as "goturu", actualExpenses: s.gider ?? 0, eligibleForExemption: s.istisna, withheld: s.stopaj ?? 0 }) : null;
  return (
    <CalcLayout
      form={
        <>
          <YearField params={params} value={s.yil} onChange={(v) => set("yil", v)} />
          <Field label="Taşınmaz"><Segmented value={s.tur} onChange={(v) => set("tur", v)} options={[{ value: "konut", label: "Konut" }, { value: "isyeri", label: "İşyeri" }]} /></Field>
          <Field label="Yıllık brüt kira geliri" htmlFor="k"><NumberInput id="k" value={s.kira} onChange={(v) => set("kira", v)} /></Field>
          <Field label="Gider yöntemi"><Segmented value={s.yontem} onChange={(v) => set("yontem", v)} options={[{ value: "goturu", label: "Götürü (%15)" }, { value: "gercek", label: "Gerçek gider" }]} /></Field>
          {s.yontem === "gercek" && <Field label="Belgelendirilen giderler" htmlFor="gg"><NumberInput id="gg" value={s.gider} onChange={(v) => set("gider", v)} /></Field>}
          {s.tur === "konut" && <Check checked={s.istisna} onChange={(v) => set("istisna", v)} label={`Konut kira istisnasından yararlanıyorum (${fmtTL(p.rent.value.residentialExemption)})`} hint="Ticari kazancına dahil etmeyen ve beyan edilen gelirleri toplamı 3. dilim tutarını aşmayanlar yararlanabilir." />}
          {s.tur === "isyeri" && <Field label="Kiracının kestiği stopaj" htmlFor="st"><NumberInput id="st" value={s.stopaj} onChange={(v) => set("stopaj", v)} /></Field>}
          <SourceLine source={p.rent.source} note={p.rent.note} />
        </>
      }
      result={
        !r ? <Empty>Kira gelirini girin.</Empty> : (
          <>
            <ResultHeader title="Kira geliri vergisi" params={p} summary={`${fmtTL(s.kira!)} kira → ${fmtTL(r.tax)}`} />
            <div className="grid gap-3 sm:grid-cols-3">
              <Stat emphasis label="Hesaplanan gelir vergisi" value={fmtTL(r.tax)} />
              <Stat label="Vergi matrahı" value={fmtTL(r.base)} />
              <Stat label={r.payable >= 0 ? "Ödenecek (stopaj sonrası)" : "İade"} value={fmtTL(Math.abs(r.payable))} />
            </div>
            <div className="rounded-md border px-4">
              <Row label="Brüt kira" value={fmtTL(s.kira!)} />
              <Row label="İstisna" value={`− ${fmtTL(r.exemption)}`} />
              <Row label={s.yontem === "goturu" ? "Götürü gider (%15)" : "Gerçek gider"} value={`− ${fmtTL(r.expenses)}`} />
              <Row label="Matrah" value={fmtTL(r.base)} strong />
            </div>
            <BracketBars slices={r.progressive.slices} total={r.progressive.total} />
            <Disclaimer params={p} />
          </>
        )
      }
    />
  );
}

/* ================= Değer artış ================= */
export function CapitalGainsCalculator({ params }: CalcProps) {
  const [s, set] = useShareableState({ yil: base, tur: "gayrimenkul", satis: 6000000 as number | null, alis: 3500000 as number | null, masraf: 0 as number | null, sure: 3, ufe1: null as number | null, ufe2: null as number | null });
  const p = resolveParams(params, s.yil);
  const r = safe(() => (s.satis && s.alis ? calculateCapitalGains(p, { salePrice: s.satis, cost: s.alis, expenses: s.masraf ?? 0, assetType: s.tur as "gayrimenkul", holdingYears: s.sure, indexStart: s.ufe1 ?? undefined, indexEnd: s.ufe2 ?? undefined }) : null));
  return (
    <CalcLayout
      form={
        <>
          <YearField params={params} value={s.yil} onChange={(v) => set("yil", v)} />
          <Field label="Varlık türü"><Segmented value={s.tur} onChange={(v) => set("tur", v)} options={[{ value: "gayrimenkul", label: "Gayrimenkul" }, { value: "diger", label: "Diğer (hisse vb.)" }]} /></Field>
          <Field label="Satış bedeli" htmlFor="sb"><NumberInput id="sb" value={s.satis} onChange={(v) => set("satis", v)} /></Field>
          <Field label="Alış bedeli" htmlFor="ab"><NumberInput id="ab" value={s.alis} onChange={(v) => set("alis", v)} /></Field>
          <Field label="Alım-satım giderleri" htmlFor="m"><NumberInput id="m" value={s.masraf} onChange={(v) => set("masraf", v)} /></Field>
          {s.tur === "gayrimenkul" && <Field label="Elde tutma süresi" htmlFor="sure"><Select id="sure" value={s.sure} onChange={(e) => set("sure", Number(e.target.value))}>{[0, 1, 2, 3, 4, 5, 6].map((y) => <option key={y} value={y}>{y === 6 ? "5 yıldan fazla" : y === 5 ? "Tam 5 yıl" : `${y}–${y + 1} yıl`}</option>)}</Select></Field>}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Yİ-ÜFE (alımdan önceki ay)" htmlFor="u1"><NumberInput id="u1" value={s.ufe1} onChange={(v) => set("ufe1", v)} suffix="" /></Field>
            <Field label="Yİ-ÜFE (satıştan önceki ay)" htmlFor="u2"><NumberInput id="u2" value={s.ufe2} onChange={(v) => set("ufe2", v)} suffix="" /></Field>
          </div>
          <p className="text-xs text-muted-foreground">Endeks değerleri TÜİK'ten alınır; boş bırakılırsa endeksleme yapılmaz.</p>
        </>
      }
      result={
        !r ? <Empty>Satış ve alış bedellerini girin.</Empty> : (
          <>
            <ResultHeader title="Değer artış kazancı" params={p} summary={`Vergi ${fmtTL(r.tax)}`} />
            {r.exemptByHolding ? (
              <Notice tone="info" title="Vergiye tabi değil">5 yıldan uzun süre elde tutulan gayrimenkulün satış kazancı gelir vergisine tabi değildir.</Notice>
            ) : (
              <>
                <div className="grid gap-3 sm:grid-cols-3">
                  <Stat emphasis label="Hesaplanan vergi" value={fmtTL(r.tax)} />
                  <Stat label="Değer artış kazancı" value={fmtTL(r.gain)} />
                  <Stat label="Endekslenmiş maliyet" value={fmtTL(r.indexedCost)} sub={r.indexed ? "Yİ-ÜFE ile endekslendi" : "Endeksleme yok"} />
                </div>
                {r.exemption > 0 && <Row label="İstisna" value={`− ${fmtTL(r.exemption)}`} />}
                {r.progressive && <BracketBars slices={r.progressive.slices} total={r.progressive.total} />}
              </>
            )}
            <Disclaimer params={p} extra={<Notice tone="info">Diğer beyan edilecek gelirleriniz varsa vergi, toplam matrah üzerinden hesaplanacağı için daha yüksek olabilir.</Notice>} />
          </>
        )
      }
    />
  );
}

/* ================= Veraset ================= */
export function InheritanceCalculator({ params }: CalcProps) {
  const [s, set] = useShareableState({ yil: base, deger: 8000000 as number | null, tur: "veraset", yakinlik: "altsoy-es" });
  const p = resolveParams(params, s.yil);
  const r = safe(() => (s.deger ? calculateInheritanceTax(p, { amount: s.deger, kind: s.tur as "veraset", relation: s.yakinlik as "altsoy-es" }) : null));
  return (
    <CalcLayout
      form={
        <>
          <YearField params={params} value={s.yil} onChange={(v) => set("yil", v)} />
          <Field label="İntikal şekli"><Segmented value={s.tur} onChange={(v) => set("tur", v)} options={[{ value: "veraset", label: "Miras (veraset)" }, { value: "ivazsiz", label: "Bağış (ivazsız)" }]} /></Field>
          <Field label="Mirasçının payına düşen değer" htmlFor="d"><NumberInput id="d" value={s.deger} onChange={(v) => set("deger", v)} /></Field>
          {s.tur === "veraset" && (
            <Field label="Yakınlık" htmlFor="y"><Select id="y" value={s.yakinlik} onChange={(e) => set("yakinlik", e.target.value)}><option value="altsoy-es">Çocuk / eş (altsoy ile birlikte)</option><option value="es-cocuksuz">Eş (altsoy yoksa)</option><option value="diger">Diğer mirasçılar</option></Select></Field>
          )}
          <SourceLine source={p.inheritance.source} note={p.inheritance.note} />
        </>
      }
      result={
        !r ? <Empty>{p.inheritance.status === "eksik" ? "Bu yılın tarifesi veri setinde yok." : "Değeri girin."}</Empty> : (
          <>
            <ResultHeader title="Veraset ve intikal vergisi" params={p} summary={`${fmtTL(s.deger!)} → ${fmtTL(r.tax)}`} />
            {p.inheritance.status === "dogrulama-bekliyor" && <Notice tone="warn">Bu yılın istisna ve dilim tutarları resmî tebliğ metniyle karşılaştırılmayı bekliyor. <StatusBadge status="dogrulama-bekliyor" className="ml-1 align-middle" /></Notice>}
            <div className="grid gap-3 sm:grid-cols-3">
              <Stat emphasis label="Hesaplanan vergi" value={fmtTL(r.tax)} />
              <Stat label="Uygulanan istisna" value={fmtTL(r.exemption)} />
              <Stat label="Efektif oran" value={fmtPct(r.effectiveRate)} />
            </div>
            <BracketBars slices={r.progressive.slices} total={r.progressive.total} />
            <Disclaimer params={p} extra={<p className="text-xs text-muted-foreground">Vergi üç yılda, Mayıs ve Kasım aylarında altı eşit taksitte ödenir.</p>} />
          </>
        )
      }
    />
  );
}

/* ================= Damga ================= */
export function StampCalculator({ params }: CalcProps) {
  const [s, set] = useShareableState({ yil: base, tutar: 240000 as number | null, belge: "kira", nusha: 1 });
  const p = resolveParams(params, s.yil);
  const r = s.tutar ? calculateStampTax(p, { amount: s.tutar, doc: s.belge as StampDoc, copies: s.nusha }) : null;
  return (
    <CalcLayout
      form={
        <>
          <YearField params={params} value={s.yil} onChange={(v) => set("yil", v)} includeForecast={false} />
          <Field label="Belge türü" htmlFor="b"><Select id="b" value={s.belge} onChange={(e) => set("belge", e.target.value)}><option value="kira">Kira sözleşmesi (binde 1,89)</option><option value="sozlesme">Belirli parayı içeren sözleşme (binde 9,48)</option><option value="bordro">Maaş bordrosu (binde 7,59)</option><option value="makbuz">Makbuz / ödeme belgesi (binde 7,59)</option></Select></Field>
          <Field label={s.belge === "kira" ? "Sözleşme süresince toplam kira" : "Belge tutarı"} htmlFor="t" hint={s.belge === "kira" ? "Aylık kira × sözleşme süresi (ay)" : undefined}><NumberInput id="t" value={s.tutar} onChange={(v) => set("tutar", v)} /></Field>
          <Field label="İmzalı nüsha sayısı" htmlFor="n"><Select id="n" value={s.nusha} onChange={(e) => set("nusha", Number(e.target.value))}>{[1, 2, 3, 4].map((x) => <option key={x} value={x}>{x}</option>)}</Select></Field>
          <SourceLine source={p.stamp.source} note={p.stamp.note} />
        </>
      }
      result={
        !r ? <Empty>Tutarı girin.</Empty> : (
          <>
            <ResultHeader title="Damga vergisi" params={p} summary={`${fmtTL(r.tax)}`} />
            <div className="grid gap-3 sm:grid-cols-2"><Stat emphasis label="Toplam damga vergisi" value={fmtTL(r.tax)} /><Stat label="Nüsha başına" value={fmtTL(r.perCopy)} sub={fmtPermille(r.rate)} /></div>
            <Disclaimer params={p} />
          </>
        )
      }
    />
  );
}

/* ================= ÖTV ================= */
export function OtvCalculator({ params }: CalcProps) {
  const p = params[FORECAST.baseYear];
  const [s, set] = useShareableState({ matrah: 1000000 as number | null, oran: 70 as number | null, kdv: 0.2 });
  const r = s.matrah && s.oran != null ? calculateOtv({ base: s.matrah, otvRate: s.oran / 100, vatRate: s.kdv }) : null;
  return (
    <CalcLayout
      form={
        <>
          <Notice tone="warn" title="Beta">Taşıt ÖTV tarifesi (motor hacmi ve matrah dilimleri) veri setimizde henüz doğrulanmadığı için oranı kendiniz giriyorsunuz.</Notice>
          <Field label="ÖTV matrahı (vergisiz fiyat)" htmlFor="m"><NumberInput id="m" value={s.matrah} onChange={(v) => set("matrah", v)} /></Field>
          <Field label="ÖTV oranı" htmlFor="o"><NumberInput id="o" value={s.oran} onChange={(v) => set("oran", v)} suffix="%" /></Field>
          <Field label="KDV oranı"><Segmented value={s.kdv} onChange={(v) => set("kdv", v)} options={p.vat.value.rates.map((x) => ({ value: x, label: `%${pc(x)}` }))} /></Field>
        </>
      }
      result={
        !r ? <Empty>Matrah ve oranı girin.</Empty> : (
          <>
            <ResultHeader title="ÖTV" params={p} summary={`Toplam ${fmtTL(r.total)}`} />
            <div className="grid gap-3 sm:grid-cols-3"><Stat label="ÖTV" value={fmtTL(r.otv)} /><Stat label="KDV" value={fmtTL(r.vat)} /><Stat emphasis label="Vergiler dahil fiyat" value={fmtTL(r.total)} /></div>
            <div className="rounded-md border px-4"><Row label="Matrah" value={fmtTL(r.base)} /><Row label="ÖTV" value={`+ ${fmtTL(r.otv)}`} /><Row label="KDV matrahı" value={fmtTL(r.vatBase)} /><Row label="KDV" value={`+ ${fmtTL(r.vat)}`} /><Row label="Toplam" value={fmtTL(r.total)} strong /><Row label="Toplam vergi yükü" value={fmtPct((r.otv + r.vat) / r.total)} muted /></div>
            <Disclaimer params={p} />
          </>
        )
      }
    />
  );
}

/* ================= ÖİV ================= */
export function OivCalculator({ params }: CalcProps) {
  const p = params[FORECAST.baseYear];
  const [s, set] = useShareableState({ bedel: 500 as number | null });
  const r = s.bedel ? calculateOiv(p, { base: s.bedel }) : null;
  return (
    <CalcLayout
      form={<><Field label="Vergisiz hizmet bedeli" htmlFor="b"><NumberInput id="b" value={s.bedel} onChange={(v) => set("bedel", v)} /></Field><SourceLine note={`ÖİV oranı %${pc(p.oiv.value.rate)} olarak alınmıştır; hizmet türüne göre farklı oranlar uygulanabilir.`} /></>}
      result={!r ? <Empty>Bedeli girin.</Empty> : (
        <>
          <ResultHeader title="ÖİV" params={p} summary={`Fatura ${fmtTL(r.total)}`} />
          {p.oiv.status !== "kesin" && <Notice tone="warn">ÖİV oranı doğrulama bekliyor. <StatusBadge status={p.oiv.status} className="ml-1 align-middle" /></Notice>}
          <div className="grid gap-3 sm:grid-cols-3"><Stat label={`ÖİV (%${pc(r.rate)})`} value={fmtTL(r.oiv)} /><Stat label="KDV" value={fmtTL(r.vat)} /><Stat emphasis label="Fatura toplamı" value={fmtTL(r.total)} /></div>
          <Disclaimer params={p} />
        </>
      )}
    />
  );
}

/* ================= Tapu ================= */
export function DeedCalculator({ params }: CalcProps) {
  const [s, set] = useShareableState({ yil: base, deger: 4000000 as number | null });
  const p = resolveParams(params, s.yil);
  const r = s.deger ? calculateDeedFee(p, { declaredValue: s.deger }) : null;
  return (
    <CalcLayout
      form={<><YearField params={params} value={s.yil} onChange={(v) => set("yil", v)} includeForecast={false} /><Field label="Beyan edilen satış bedeli" htmlFor="d" hint="Emlak vergi değerinden düşük olamaz."><NumberInput id="d" value={s.deger} onChange={(v) => set("deger", v)} /></Field><SourceLine source={p.deed.source} note={p.deed.note} /></>}
      result={!r ? <Empty>Satış bedelini girin.</Empty> : (
        <>
          <ResultHeader title="Tapu harcı" params={p} summary={`Toplam ${fmtTL(r.total)}`} />
          <div className="grid gap-3 sm:grid-cols-3"><Stat label="Alıcı (binde 20)" value={fmtTL(r.buyer)} /><Stat label="Satıcı (binde 20)" value={fmtTL(r.seller)} /><Stat emphasis label="Toplam tapu harcı" value={fmtTL(r.total)} /></div>
          <Disclaimer params={p} />
        </>
      )}
    />
  );
}

/* ================= Maktu harçlar ================= */
function FeeTable({ params, pick, title }: CalcProps & { title: string; pick: (p: YearParams) => { label: string; amount: number }[] | null }) {
  const years = Object.keys(params).map(Number).sort();
  const base26 = params[FORECAST.baseYear];
  const cols = [...years.map((y) => ({ key: String(y), p: params[y] })), ...(["dusuk", "orta", "yuksek"] as const).map((sc) => ({ key: `${FORECAST.targetYear}-${sc}`, p: resolveParams(params, `${FORECAST.targetYear}-${sc}`) }))];
  const rows = pick(base26) ?? [];
  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-lg border bg-surface shadow-card">
        <table className="w-full min-w-[640px] text-sm tnum">
          <thead className="bg-muted/60 text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left font-medium">{title}</th>
              {cols.map((c) => <th key={c.key} className="px-4 py-3 text-right font-medium">{c.key.includes("-") ? <>{FORECAST.targetYear}<br /><span className="font-normal">{FORECAST.scenarios[c.key.split("-")[1] as "dusuk"].label}</span></> : c.key}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="border-t">
                <td className="px-4 py-3 font-medium">{row.label}</td>
                {cols.map((c) => {
                  const v = pick(c.p)?.[i]?.amount;
                  return <td key={c.key} className={cn("px-4 py-3 text-right", c.key === String(FORECAST.baseYear) && "bg-accent/[.06] font-semibold", c.key.includes("-") && "text-sky-700 dark:text-sky-300")}>{v != null ? fmtTL(v) : <span className="text-muted-foreground">—</span>}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5"><StatusBadge status={base26.passport.status} /> {FORECAST.baseYear} tutarları</span>
        <span className="flex items-center gap-1.5"><StatusBadge status="tahmin" /> {FORECAST.targetYear} senaryoları</span>
        <span>“—”: veri setinde bulunmayan / doğrulanmamış tutar.</span>
      </div>
    </div>
  );
}
export function PassportFees({ params }: CalcProps) {
  const p = params[FORECAST.baseYear];
  return <div className="space-y-3"><FeeTable params={params} title="Pasaport süresi" pick={(x) => x.passport.value.map((v) => ({ label: v.label, amount: v.amount }))} /><SourceLine source={p.passport.source} note={p.passport.note} /></div>;
}
export function LicenseFees({ params }: CalcProps) {
  const p = params[FORECAST.baseYear];
  return <div className="space-y-3"><FeeTable params={params} title="Sürücü belgesi sınıfı" pick={(x) => x.license.value.map((v) => ({ label: v.label, amount: v.amount }))} /><SourceLine source={p.license.source} note={p.license.note} /></div>;
}
export function ImeiFees({ params }: CalcProps) {
  const p = params[FORECAST.baseYear];
  return <div className="space-y-3"><FeeTable params={params} title="Harç" pick={(x) => [{ label: "IMEI kayıt harcı", amount: x.imei.value }, { label: "Yurt dışı çıkış harcı", amount: x.exitFee.value }]} /><SourceLine source={p.imei.source} note="IMEI harcı yurt dışından yolcu beraberinde getirilen cihazlar içindir; 120 gün içinde ödenmelidir." /></div>;
}
