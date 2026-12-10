"use client";
import * as React from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { calculateSalary, grossFromNet, monthName, type EmployerIncentive } from "@/lib/calc";
import { FORECAST } from "@/lib/forecast";
import { fmtPct, fmtTL, fmtTL0, pc } from "@/lib/utils";
import { Field, Row, Segmented, Select, SourceLine, Stat } from "../ui/primitives";
import { NumberInput } from "../ui/number-input";
import { CalcLayout, Disclaimer, Empty, ResultHeader, YearSelect, resolveParams, useShareableState, type CalcProps } from "./shared";

export function SalaryCalculator({ params, employerFocus }: CalcProps & { employerFocus?: boolean }) {
  const [s, set] = useShareableState({ tutar: 100000 as number | null, yon: "brut", yil: String(FORECAST.baseYear), tesvik: employerFocus ? "genel" : "yok", kiyas: `${FORECAST.targetYear}-yuksek` });
  const p = resolveParams(params, s.yil);
  const amount = s.tutar ?? 0;
  const gross = React.useMemo(() => (s.yon === "net" && amount > 0 ? grossFromNet(p, amount, 1, s.tesvik as EmployerIncentive) : amount), [p, amount, s.yon, s.tesvik]);
  const r = React.useMemo(() => (gross > 0 ? calculateSalary(p, { monthlyGross: gross, incentive: s.tesvik as EmployerIncentive }) : null), [p, gross, s.tesvik]);
  const cmpP = resolveParams(params, s.kiyas);
  const cmp = React.useMemo(() => (gross > 0 && cmpP.year !== p.year ? calculateSalary(cmpP, { monthlyGross: gross, incentive: s.tesvik as EmployerIncentive }) : null), [cmpP, p.year, gross, s.tesvik]);
  const [month, setMonth] = React.useState(1);
  const m = r?.months[month - 1];

  return (
    <CalcLayout
      form={
        <>
          <Field label="Hesaplama yönü">
            <Segmented value={s.yon} onChange={(v) => set("yon", v)} options={[{ value: "brut", label: "Brütten nete" }, { value: "net", label: "Netten brüte" }]} />
          </Field>
          <Field label={s.yon === "brut" ? "Aylık brüt ücret" : "Ocak ayı hedef net ücret"} htmlFor="tutar" hint={`${p.year} brüt asgari ücret: ${fmtTL(p.payroll.value.minWageGross)}`}>
            <NumberInput id="tutar" value={s.tutar} onChange={(v) => set("tutar", v)} />
          </Field>
          <div className="flex flex-wrap gap-1.5">
            {[p.payroll.value.minWageGross, 50000, 80000, 100000, 150000].map((v) => (
              <button key={v} type="button" onClick={() => { set("yon", "brut"); set("tutar", v); }} className="rounded-full border px-2.5 py-1 text-xs text-muted-foreground transition hover:border-accent hover:text-accent">
                {v === p.payroll.value.minWageGross ? "Asgari ücret" : fmtTL0(v)}
              </button>
            ))}
          </div>
          <Field label="Vergi yılı" htmlFor="yil">
            <YearSelect id="yil" map={params} value={s.yil} onChange={(v) => set("yil", v)} />
          </Field>
          <Field label="İşveren prim indirimi" htmlFor="tesvik" hint="Yalnızca işveren maliyetini etkiler; çalışanın net ücreti değişmez.">
            <Select id="tesvik" value={s.tesvik} onChange={(e) => set("tesvik", e.target.value)}>
              <option value="yok">İndirim yok</option>
              <option value="genel">Hazine destekli indirim (genel) — {(p.payroll.value.sgkEmployerDiscount * 100).toLocaleString("tr-TR")} puan</option>
              <option value="imalat">İmalat sektörü — {(p.payroll.value.sgkEmployerDiscountManufacturing * 100).toLocaleString("tr-TR")} puan</option>
            </Select>
          </Field>
          <Field label="Karşılaştırılacak yıl" htmlFor="kiyas">
            <YearSelect id="kiyas" map={params} value={s.kiyas} onChange={(v) => set("kiyas", v)} />
          </Field>
          <SourceLine source={p.payroll.source} note={p.payroll.note} />
        </>
      }
      result={
        !r || !m ? (
          <Empty>Brüt veya net ücret girin; sonuç anında hesaplanır.</Empty>
        ) : (
          <>
            <ResultHeader title={employerFocus ? "İşveren maliyeti" : "Maaş hesaplama"} params={p} summary={`${fmtTL(gross)} brüt → ${fmtTL(m.net)} net (${p.year})`} />
            <div className="grid gap-3 sm:grid-cols-3">
              {employerFocus ? (
                <>
                  <Stat emphasis label="Aylık işveren maliyeti (Ocak)" value={fmtTL(m.employerCost)} />
                  <Stat label="Yıllık toplam maliyet" value={fmtTL0(r.totals.employerCost)} />
                  <Stat label="Çalışanın net ücreti (Ocak)" value={fmtTL(m.net)} />
                </>
              ) : (
                <>
                  <Stat emphasis label={`Net maaş (${monthName(1)})`} value={fmtTL(r.months[0].net)} sub={s.yon === "net" ? `Gerekli brüt: ${fmtTL(gross)}` : undefined} />
                  <Stat label="Yıllık ortalama net" value={fmtTL(r.averageNet)} sub={`Aralık: ${fmtTL(r.months[11].net)}`} />
                  <Stat label="İşveren maliyeti (Ocak)" value={fmtTL(m.employerCost)} />
                </>
              )}
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <h3 className="text-sm font-semibold">Aylık kesinti dökümü</h3>
                <Select aria-label="Ay seçin" className="h-9 w-36 text-sm" value={month} onChange={(e) => setMonth(Number(e.target.value))}>
                  {r.months.map((x) => <option key={x.month} value={x.month}>{monthName(x.month)}</option>)}
                </Select>
              </div>
              <div className="rounded-md border px-4">
                <Row label="Brüt ücret" value={fmtTL(m.gross)} strong />
                <Row label={`SGK işçi primi (%${pc(p.payroll.value.sgkEmployee)})`} value={`− ${fmtTL(m.sgkEmployee)}`} />
                <Row label={`İşsizlik sigortası işçi primi (%${pc(p.payroll.value.unemploymentEmployee)})`} value={`− ${fmtTL(m.unemploymentEmployee)}`} />
                <Row label="Gelir vergisi matrahı" value={fmtTL(m.incomeTaxBase)} muted />
                <Row label={`Kümülatif matrah · dilim %${pc(m.bracketRate)}`} value={fmtTL(m.cumulativeTaxBase)} muted />
                <Row label="Hesaplanan gelir vergisi" value={fmtTL(m.incomeTaxCalculated)} muted />
                <Row label="Asgari ücret GV istisnası" value={`+ ${fmtTL(m.minWageIncomeTaxExemption)}`} muted />
                <Row label="Gelir vergisi" value={`− ${fmtTL(m.incomeTax)}`} />
                <Row label={`Damga vergisi (binde ${(p.payroll.value.stampRate * 1000).toLocaleString("tr-TR")}, istisna sonrası)`} value={`− ${fmtTL(m.stampTax)}`} />
                <Row label="Toplam kesinti" value={fmtTL(m.totalDeductions)} />
                <Row label="Net ücret" value={fmtTL(m.net)} strong />
              </div>
            </div>

            <div className="print-hide">
              <h3 className="mb-1 text-sm font-semibold">Yıl boyunca net ücret</h3>
              <p className="mb-3 text-xs text-muted-foreground">Kümülatif matrah vergi dilimlerini aştıkça net ücret düşer.</p>
              <div className="h-56 w-full">
                <ResponsiveContainer>
                  <BarChart data={r.months.map((x) => ({ ay: monthName(x.month).slice(0, 3), net: x.net, vergi: x.incomeTax + x.stampTax }))} margin={{ left: 0, right: 8, top: 4 }}>
                    <CartesianGrid vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="ay" tickLine={false} axisLine={false} fontSize={11} stroke="hsl(var(--muted-foreground))" />
                    <YAxis tickLine={false} axisLine={false} fontSize={11} width={56} stroke="hsl(var(--muted-foreground))" tickFormatter={(v) => `${Math.round(v / 1000)}B`} />
                    <Tooltip cursor={{ fill: "hsl(var(--muted))" }} contentStyle={{ background: "hsl(var(--surface))", border: "1px solid hsl(var(--border))", borderRadius: 10, fontSize: 12 }} formatter={(v: number, n) => [fmtTL(v), n === "net" ? "Net ücret" : "Vergi"]} />
                    <Bar dataKey="net" stackId="a" fill="hsl(var(--accent))" radius={[0, 0, 0, 0]} />
                    <Bar dataKey="vergi" stackId="a" fill="hsl(var(--primary) / .25)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <details className="group rounded-md border">
              <summary className="cursor-pointer select-none px-4 py-3 text-sm font-semibold">12 aylık bordro tablosu</summary>
              <div className="overflow-x-auto border-t">
                <table className="w-full min-w-[640px] text-right text-xs tnum">
                  <thead className="bg-muted/60 text-muted-foreground">
                    <tr>{["Ay", "Brüt", "SGK+İşs.", "Gelir v.", "Damga v.", "Net", "İşveren maliyeti"].map((h) => <th key={h} className="px-3 py-2 font-medium first:text-left">{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {r.months.map((x) => (
                      <tr key={x.month} className="border-t">
                        <td className="px-3 py-2 text-left">{monthName(x.month)}</td>
                        <td className="px-3 py-2">{fmtTL(x.gross)}</td>
                        <td className="px-3 py-2">{fmtTL(x.sgkEmployee + x.unemploymentEmployee)}</td>
                        <td className="px-3 py-2">{fmtTL(x.incomeTax)}</td>
                        <td className="px-3 py-2">{fmtTL(x.stampTax)}</td>
                        <td className="px-3 py-2 font-semibold">{fmtTL(x.net)}</td>
                        <td className="px-3 py-2">{fmtTL(x.employerCost)}</td>
                      </tr>
                    ))}
                    <tr className="border-t bg-muted/40 font-semibold">
                      <td className="px-3 py-2 text-left">Toplam</td>
                      <td className="px-3 py-2">{fmtTL(r.totals.gross)}</td>
                      <td className="px-3 py-2">{fmtTL(r.totals.sgkEmployee + r.totals.unemploymentEmployee)}</td>
                      <td className="px-3 py-2">{fmtTL(r.totals.incomeTax)}</td>
                      <td className="px-3 py-2">{fmtTL(r.totals.stampTax)}</td>
                      <td className="px-3 py-2">{fmtTL(r.totals.net)}</td>
                      <td className="px-3 py-2">{fmtTL(r.totals.employerCost)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </details>

            {employerFocus && (
              <div className="rounded-md border px-4">
                <Row label="Brüt ücret (Ocak)" value={fmtTL(m.gross)} />
                <Row label={`SGK işveren hissesi (%${((p.payroll.value.sgkEmployer) * 100).toLocaleString("tr-TR")} − indirim)`} value={`+ ${fmtTL(m.sgkEmployer)}`} />
                <Row label={`İşsizlik sigortası işveren primi (%${pc(p.payroll.value.unemploymentEmployer)})`} value={`+ ${fmtTL(m.unemploymentEmployer)}`} />
                <Row label="Toplam işveren maliyeti" value={fmtTL(m.employerCost)} strong />
              </div>
            )}

            {cmp && (
              <div className="rounded-md border bg-muted/30 p-4 print-hide">
                <h3 className="text-sm font-semibold">{p.year} – {cmp.year} karşılaştırması (aynı brüt ücret)</h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  <Stat label={`${p.year} yıllık net`} value={fmtTL0(r.totals.net)} />
                  <Stat label={`${cmp.year} yıllık net${cmpP.status === "tahmin" ? " (tahmin)" : ""}`} value={fmtTL0(cmp.totals.net)} />
                  <Stat label="Fark" value={`${cmp.totals.net - r.totals.net >= 0 ? "+" : ""}${fmtTL0(cmp.totals.net - r.totals.net)}`} sub={`Yıllık vergi: ${fmtPct((cmp.totals.incomeTax - r.totals.incomeTax) / Math.max(1, r.totals.incomeTax))} değişim`} />
                </div>
              </div>
            )}
            <Disclaimer params={p} />
          </>
        )
      }
    />
  );
}
