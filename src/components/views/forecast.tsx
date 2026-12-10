"use client";
import * as React from "react";
import { Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { FORECAST, SCENARIOS, forecastCards, groupRate, projectParams, type Scenario } from "@/lib/forecast";
import type { DataStatus, YearParams } from "@/lib/types";
import { fmtTL, fmtTL0 } from "@/lib/utils";
import { Notice, Segmented, Select, SourceLine, StatusBadge } from "../ui/primitives";
import type { ParamsMap } from "../calculators/shared";
import { ForecastCardView } from "./forecast-card";

export const COMPARE_ITEMS: { id: string; label: string; get: (p: YearParams) => number | null; statusOf: (p: YearParams) => DataStatus }[] = [
  { id: "gv1", label: "Gelir vergisi 1. dilim üst sınırı", get: (p) => p.incomeTax.value.wage[0].upTo, statusOf: (p) => p.incomeTax.status },
  { id: "gv2", label: "Gelir vergisi 2. dilim üst sınırı", get: (p) => p.incomeTax.value.wage[1].upTo, statusOf: (p) => p.incomeTax.status },
  { id: "asgari", label: "Brüt asgari ücret", get: (p) => p.payroll.value.minWageGross, statusOf: (p) => p.payroll.status },
  { id: "asgarinet", label: "Net asgari ücret", get: (p) => p.payroll.value.minWageNet, statusOf: (p) => p.payroll.status },
  { id: "kira", label: "Konut kira geliri istisnası", get: (p) => p.rent.value.residentialExemption, statusOf: (p) => p.rent.status },
  { id: "mtv1300", label: "MTV · 1.300 cm³ altı, 1-3 yaş (en düşük dilim)", get: (p) => p.mtv.cars[0]?.bands[0]?.amounts?.[0] ?? null, statusOf: (p) => p.mtv.status },
  { id: "mtv1600", label: "MTV · 1.301–1.600 cm³, 1-3 yaş (en düşük dilim)", get: (p) => p.mtv.cars[1]?.bands[0]?.amounts?.[0] ?? null, statusOf: (p) => p.mtv.status },
  { id: "pasaport1", label: "Pasaport harcı · 1 yıl", get: (p) => p.passport.value[0]?.amount ?? null, statusOf: (p) => p.passport.status },
  { id: "pasaport10", label: "Pasaport harcı · 3 yıldan uzun", get: (p) => p.passport.value[2]?.amount ?? null, statusOf: (p) => p.passport.status },
  { id: "ehliyetB", label: "Sürücü belgesi harcı · B sınıfı", get: (p) => p.license.value[1]?.amount ?? null, statusOf: (p) => p.license.status },
  { id: "imei", label: "IMEI kayıt harcı", get: (p) => p.imei.value, statusOf: (p) => p.imei.status },
];

export function buildSeries(params: ParamsMap, itemId: string) {
  const item = COMPARE_ITEMS.find((i) => i.id === itemId)!;
  const years = Object.keys(params).map(Number).sort();
  const rows: { label: string; value: number | null; status: DataStatus; key: string }[] = years.map((y) => ({ key: String(y), label: String(y), value: item.get(params[y]), status: item.statusOf(params[y]) }));
  for (const sc of SCENARIOS) rows.push({ key: `${FORECAST.targetYear}-${sc}`, label: `${FORECAST.targetYear} ${FORECAST.scenarios[sc].label.split(" ")[0].toLowerCase()}`, value: item.get(projectParams(sc, params[FORECAST.baseYear])), status: "tahmin" });
  return { item, rows };
}

export function SeriesChart({ rows }: { rows: ReturnType<typeof buildSeries>["rows"] }) {
  const data = rows.filter((r) => r.value != null);
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 24, right: 8, left: 0 }}>
          <CartesianGrid vertical={false} stroke="hsl(var(--border))" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={11} stroke="hsl(var(--muted-foreground))" interval={0} />
          <YAxis tickLine={false} axisLine={false} fontSize={11} width={64} stroke="hsl(var(--muted-foreground))" tickFormatter={(v) => (v >= 1e6 ? `${(v / 1e6).toLocaleString("tr-TR")} Mn` : v >= 1000 ? `${Math.round(v / 1000)} B` : String(v))} />
          <Tooltip cursor={{ fill: "hsl(var(--muted))" }} contentStyle={{ background: "hsl(var(--surface))", border: "1px solid hsl(var(--border))", borderRadius: 10, fontSize: 12 }} formatter={(v: number) => [fmtTL(v), "Tutar"]} />
          <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={56}>
            {data.map((d) => <Cell key={d.key} fill={d.status === "tahmin" ? "hsl(199 89% 48% / .75)" : d.key === String(FORECAST.baseYear) ? "hsl(var(--accent))" : "hsl(var(--primary) / .35)"} />)}
            <LabelList dataKey="value" position="top" fontSize={10} formatter={(v: number) => fmtTL0(v).replace(" TL", "")} fill="hsl(var(--muted-foreground))" />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ForecastView({ params }: { params: ParamsMap }) {
  const [sc, setSc] = React.useState<Scenario>("yuksek");
  const [item, setItem] = React.useState("mtv1300");
  const base = params[FORECAST.baseYear];
  const cards = forecastCards(base);
  const { rows } = buildSeries(params, item);
  return (
    <div className="space-y-10">
      <div className="grid gap-4 md:grid-cols-3">
        <div className="card p-5"><div className="text-xs text-muted-foreground">Yeniden değerleme oranı ({FORECAST.targetYear})</div><div className="mt-1 flex items-center gap-2 text-3xl font-semibold tnum">%{(FORECAST.revaluationRate.value * 100).toLocaleString("tr-TR")} <StatusBadge status="kesin" /></div><SourceLine className="mt-2" source={FORECAST.revaluationRate.source} /></div>
        <div className="card p-5"><div className="text-xs text-muted-foreground">{FORECAST.baseYear}'de harç ve MTV'ye uygulanan</div><div className="mt-1 text-3xl font-semibold tnum">%{(base.feeIncreaseRate.value * 100).toLocaleString("tr-TR")}</div><p className="mt-2 text-xs text-muted-foreground">Yeniden değerleme oranı %{(base.revaluationRate.value * 100).toLocaleString("tr-TR")} iken Cumhurbaşkanı kararıyla düşürüldü.</p></div>
        <div className="card p-5"><div className="text-xs text-muted-foreground">Son hesaplama</div><div className="mt-1 text-3xl font-semibold">{new Date(FORECAST.calculatedAt).toLocaleDateString("tr-TR")}</div><p className="mt-2 text-xs text-muted-foreground">Resmî tutarlar açıklandığında tahminler arşivlenir ve kesin tutarlarla değiştirilir.</p></div>
      </div>

      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold tracking-tight">Tahmin kartları</h2>
          <div className="w-full max-w-md"><Segmented ariaLabel="Senaryo" value={sc} onChange={setSc} options={SCENARIOS.map((s) => ({ value: s, label: FORECAST.scenarios[s].label }))} /></div>
        </div>
        <p className="mb-5 max-w-3xl text-sm text-muted-foreground">{FORECAST.scenarios[sc].description}</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{cards.map((c) => <ForecastCardView key={c.id} card={c} scenario={sc} />)}</div>
      </div>

      <div className="card p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Yıllara göre değişim</h2>
          <div className="w-full max-w-sm"><Select aria-label="Kalem seçin" value={item} onChange={(e) => setItem(e.target.value)}>{COMPARE_ITEMS.map((i) => <option key={i.id} value={i.id}>{i.label}</option>)}</Select></div>
        </div>
        <SeriesChart rows={rows} />
        <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted-foreground"><span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-accent" /> Yürürlükteki yıl</span><span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-primary/35" /> Geçmiş yıllar</span><span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-sky-500/75" /> {FORECAST.targetYear} senaryoları (tahmin)</span></div>
      </div>

      <div>
        <h2 className="mb-4 text-xl font-semibold tracking-tight">Senaryo varsayımları</h2>
        <div className="overflow-x-auto rounded-lg border bg-surface">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-muted/60 text-xs text-muted-foreground"><tr><th className="px-4 py-3 text-left font-medium">Kalem grubu</th>{SCENARIOS.map((s) => <th key={s} className="px-4 py-3 text-right font-medium">{FORECAST.scenarios[s].label}</th>)}<th className="px-4 py-3 text-left font-medium">Güven</th><th className="px-4 py-3 text-left font-medium">Dayanak</th></tr></thead>
            <tbody>{FORECAST.groups.map((g) => (
              <tr key={g.id} className="border-t align-top"><td className="px-4 py-3 font-medium">{g.label}</td>{SCENARIOS.map((s) => <td key={s} className="px-4 py-3 text-right tnum">%{(groupRate(g.id, s) * 100).toLocaleString("tr-TR", { maximumFractionDigits: 2 })}</td>)}<td className="px-4 py-3 capitalize">{g.confidence}</td><td className="max-w-md px-4 py-3 text-xs leading-5 text-muted-foreground">{g.basis}</td></tr>
            ))}</tbody>
          </table>
        </div>
      </div>
      <Notice tone="info" title="Önemli">Her vergi kaleminin artışı otomatik olarak yeniden değerleme oranına eşit değildir. Cumhurbaşkanı kararları, özel kanun hükümleri ve yuvarlama kuralları nihai tutarı belirler. Bu sayfadaki değerler kesinleşmiş vergi tutarı değildir.</Notice>
    </div>
  );
}

export function CompareView({ params }: { params: ParamsMap }) {
  const [item, setItem] = React.useState("pasaport1");
  const { rows } = buildSeries(params, item);
  const valid = rows.filter((r) => r.value != null);
  return (
    <div className="space-y-6">
      <div className="card p-5 sm:p-6">
        <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
          <label className="text-sm font-medium">Karşılaştırılacak vergi / tutar
            <Select className="mt-1.5" value={item} onChange={(e) => setItem(e.target.value)}>{COMPARE_ITEMS.map((i) => <option key={i.id} value={i.id}>{i.label}</option>)}</Select>
          </label>
        </div>
        <SeriesChart rows={rows} />
      </div>
      <div className="overflow-x-auto rounded-lg border bg-surface">
        <table className="w-full min-w-[520px] text-sm tnum">
          <thead className="bg-muted/60 text-xs text-muted-foreground"><tr><th className="px-4 py-3 text-left font-medium">Yıl</th><th className="px-4 py-3 text-right font-medium">Tutar</th><th className="px-4 py-3 text-right font-medium">Önceki yıla göre</th><th className="px-4 py-3 text-left font-medium">Durum</th></tr></thead>
          <tbody>
            {rows.map((r) => {
              const prev = r.status === "tahmin" ? rows.find((x) => x.key === String(FORECAST.baseYear)) : rows[rows.indexOf(r) - 1];
              const ch = r.value != null && prev?.value ? r.value / prev.value - 1 : null;
              return (
                <tr key={r.key} className="border-t">
                  <td className="px-4 py-3">{r.label}</td>
                  <td className="px-4 py-3 text-right font-medium">{r.value != null ? fmtTL(r.value) : "—"}</td>
                  <td className="px-4 py-3 text-right">{ch != null ? `%${(ch * 100).toLocaleString("tr-TR", { maximumFractionDigits: 2 })}` : "—"}</td>
                  <td className="px-4 py-3"><StatusBadge status={r.value == null ? "eksik" : r.status} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {valid.length < rows.length && <p className="text-xs text-muted-foreground">“—” olan yıllar için doğrulanmış veri henüz girilmedi.</p>}
    </div>
  );
}
