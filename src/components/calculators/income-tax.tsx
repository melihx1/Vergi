"use client";
import * as React from "react";
import { calculateIncomeTax, type IncomeType } from "@/lib/calc";
import { FORECAST } from "@/lib/forecast";
import { fmtPct, fmtTL, pc } from "@/lib/utils";
import { Check, Field, Row, Segmented, Select, SourceLine, Stat } from "../ui/primitives";
import { NumberInput } from "../ui/number-input";
import { CalcLayout, Disclaimer, Empty, ResultHeader, YearSelect, resolveParams, useShareableState, type CalcProps } from "./shared";

export function BracketBars({ slices, total }: { slices: { from: number; to: number | null; rate: number; taxable: number; tax: number }[]; total: number }) {
  const max = Math.max(...slices.map((s) => s.taxable), 1);
  return (
    <div className="space-y-2">
      {slices.map((s, i) => (
        <div key={i} className="grid grid-cols-[64px_1fr_auto] items-center gap-3 text-sm">
          <span className={`tnum font-semibold ${s.taxable > 0 ? "" : "text-muted-foreground/50"}`}>%{pc(s.rate)}</span>
          <div className="min-w-0">
            <div className="h-2.5 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${(s.taxable / max) * 100}%`, opacity: 0.45 + s.rate }} />
            </div>
            <div className="mt-1 truncate text-[11px] text-muted-foreground tnum">
              {s.from.toLocaleString("tr-TR")} – {s.to ? s.to.toLocaleString("tr-TR") : "üzeri"} TL · dilimdeki tutar {fmtTL(s.taxable)}
            </div>
          </div>
          <span className="tnum text-right text-sm font-medium">{fmtTL(s.tax)}</span>
        </div>
      ))}
      <div className="flex justify-between border-t pt-2 text-sm font-semibold"><span>Tarifeye göre vergi</span><span className="tnum">{fmtTL(total)}</span></div>
    </div>
  );
}

export function IncomeTaxCalculator({ params }: CalcProps) {
  const [s, set] = useShareableState({ tutar: 960000 as number | null, donem: "yillik", tur: "ucret", yil: String(FORECAST.baseYear), sgk: true, au: true, indirim: 0 as number | null });
  const p = resolveParams(params, s.yil);
  const annual = (s.tutar ?? 0) * (s.donem === "aylik" ? 12 : 1);
  const r = React.useMemo(
    () => (annual > 0 ? calculateIncomeTax(p, { annualGross: annual, incomeType: s.tur as IncomeType, deductSocialSecurity: s.sgk, applyMinWageExemption: s.au, otherDeductions: s.indirim ?? 0 }) : null),
    [p, annual, s.tur, s.sgk, s.au, s.indirim],
  );
  const wage = s.tur === "ucret";
  return (
    <CalcLayout
      form={
        <>
          <Field label="Gelir türü">
            <Select value={s.tur} onChange={(e) => set("tur", e.target.value)} aria-label="Gelir türü">
              <option value="ucret">Ücretli çalışan (ücret tarifesi)</option>
              <option value="serbest-meslek">Serbest meslek kazancı</option>
              <option value="diger">Diğer gelirler (kira, ticari vb.)</option>
            </Select>
          </Field>
          <Field label="Gelir dönemi">
            <Segmented value={s.donem} onChange={(v) => set("donem", v)} options={[{ value: "yillik", label: "Yıllık" }, { value: "aylik", label: "Aylık" }]} />
          </Field>
          <Field label={`${s.donem === "aylik" ? "Aylık" : "Yıllık"} brüt gelir`} htmlFor="gelir" hint={s.donem === "aylik" && annual > 0 ? `Yıllık: ${fmtTL(annual)}` : undefined}>
            <NumberInput id="gelir" value={s.tutar} onChange={(v) => set("tutar", v)} />
          </Field>
          <Field label="Vergi yılı" htmlFor="yil"><YearSelect id="yil" map={params} value={s.yil} onChange={(v) => set("yil", v)} /></Field>
          {wage && (
            <div className="space-y-2">
              <Check checked={s.sgk} onChange={(v) => set("sgk", v)} label="SGK ve işsizlik primlerini matrahtan düş" hint="Ücretlerde gelir vergisi matrahı, işçi primleri düşüldükten sonra bulunur." />
              <Check checked={s.au} onChange={(v) => set("au", v)} label="Asgari ücret gelir vergisi istisnasını uygula" />
            </div>
          )}
          <Field label="Diğer indirimler (isteğe bağlı)" htmlFor="ind" hint="Bağış, eğitim-sağlık harcaması gibi beyannamede indirilebilecek tutarlar.">
            <NumberInput id="ind" value={s.indirim} onChange={(v) => set("indirim", v)} />
          </Field>
          <SourceLine source={p.incomeTax.source} note={p.incomeTax.note} />
        </>
      }
      result={
        !r ? (
          <Empty>Gelir tutarını girin.</Empty>
        ) : (
          <>
            <ResultHeader title="Gelir vergisi" params={p} summary={`${fmtTL(annual)} → ${fmtTL(r.totalTax)} vergi (${p.year})`} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Stat emphasis label="Toplam gelir vergisi" value={fmtTL(r.totalTax)} sub={s.donem === "aylik" ? `Aylık ortalama ${fmtTL(r.totalTax / 12)}` : undefined} />
              <Stat label="Vergi sonrası kalan gelir" value={fmtTL(r.netIncome)} />
              <Stat label="Efektif (ortalama) oran" value={fmtPct(r.effectiveRate)} />
              <Stat label="Marjinal oran" value={`%${pc(r.marginalRate)}`} sub="Bir sonraki liraya uygulanan oran" />
            </div>
            <div className="rounded-md border px-4">
              <Row label="Yıllık brüt gelir" value={fmtTL(r.gross)} />
              {wage && <Row label="SGK ve işsizlik işçi primleri" value={`− ${fmtTL(r.socialSecurity)}`} />}
              {r.otherDeductions > 0 && <Row label="Diğer indirimler" value={`− ${fmtTL(r.otherDeductions)}`} />}
              <Row label="Vergi matrahı" value={fmtTL(r.taxBase)} strong />
              <Row label={`Uygulanan tarife: ${wage ? "ücret gelirleri" : "ücret dışı gelirler"}`} value={p.year} muted />
            </div>
            <div>
              <h3 className="mb-3 text-sm font-semibold">Dilim dilim hesaplama</h3>
              <BracketBars slices={r.progressive.slices} total={r.progressive.total} />
              {r.minWageExemption > 0 && (
                <div className="mt-2 space-y-0 rounded-md border px-4">
                  <Row label="Asgari ücret istisnası" value={`− ${fmtTL(r.minWageExemption)}`} />
                  <Row label="Ödenecek gelir vergisi" value={fmtTL(r.totalTax)} strong />
                </div>
              )}
            </div>
            <Disclaimer params={p} extra={wage ? <p className="text-xs text-muted-foreground">Ücretlerde vergi her ay kümülatif olarak kesilir; ay ay döküm için maaş hesaplama aracını kullanın.</p> : undefined} />
          </>
        )
      }
    />
  );
}
