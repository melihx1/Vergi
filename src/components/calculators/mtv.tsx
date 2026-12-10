"use client";
import * as React from "react";
import { AGE_COLUMNS, calculateMtv, type MtvInput, type Powertrain, type VehicleType } from "@/lib/calc";
import { FORECAST, SCENARIOS, projectParams } from "@/lib/forecast";
import { cn, fmtTL, pc } from "@/lib/utils";
import { Field, Notice, Row, Segmented, Select, SourceLine, Stat, StatusBadge } from "../ui/primitives";
import { NumberInput } from "../ui/number-input";
import { CalcLayout, Disclaimer, Empty, ResultHeader, YearSelect, resolveParams, useShareableState, type CalcProps } from "./shared";

export function MtvCalculator({ params }: CalcProps) {
  const [s, set] = useShareableState({ yil: String(FORECAST.baseYear), tur: "otomobil", motor: "icten-yanmali", model: 2022, tescil: "sonra", cc: 1598 as number | null, kw: 100 as number | null, deger: 450000 as number | null });
  const p = resolveParams(params, s.yil);
  const electric = s.motor === "elektrikli";
  const input: MtvInput = {
    vehicleType: s.tur as VehicleType, powertrain: s.motor as Powertrain, modelYear: s.model, registeredAfter2018: s.tescil === "sonra",
    engineCc: s.cc ?? undefined, motorKw: s.kw ?? undefined, vehicleValue: s.deger ?? undefined,
  };
  let r: ReturnType<typeof calculateMtv> | null = null;
  let err: string | null = null;
  try { r = calculateMtv(p, input); } catch (e) { err = (e as Error).message; }
  const scen = React.useMemo(() => {
    if (p.status === "tahmin") return [];
    return SCENARIOS.map((sc) => {
      try {
        const x = calculateMtv(projectParams(sc, params[FORECAST.baseYear]), input);
        return { sc, v: x.ok ? x.annual : null };
      } catch { return { sc, v: null }; }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.status, JSON.stringify(input)]);
  const prevYear = p.year - 1;
  const feeRate = p.feeIncreaseRate.value;
  const years = Array.from({ length: 2027 - 1990 + 1 }, (_, i) => 2027 - i);

  return (
    <CalcLayout
      form={
        <>
          <Field label="Vergi yılı" htmlFor="yil"><YearSelect id="yil" map={params} value={s.yil} onChange={(v) => set("yil", v)} minYear={2026} /></Field>
          <Field label="Araç türü" htmlFor="tur">
            <Select id="tur" value={s.tur} onChange={(e) => set("tur", e.target.value)}>
              <option value="otomobil">Otomobil, kaptıkaçtı, arazi taşıtı</option>
              <option value="motosiklet">Motosiklet</option>
              <option value="minibus">Minibüs</option>
              <option value="kamyonet">Panelvan / kamyonet</option>
              <option value="otobus">Otobüs</option>
              <option value="kamyon">Kamyon / çekici</option>
            </Select>
          </Field>
          {s.tur === "otomobil" && (
            <>
              <Field label="Motor tipi">
                <Segmented value={s.motor} onChange={(v) => set("motor", v)} options={[{ value: "icten-yanmali", label: "Benzin / dizel" }, { value: "hibrit", label: "Hibrit" }, { value: "elektrikli", label: "Elektrikli" }]} />
              </Field>
              {electric ? (
                <Field label="Elektrik motoru gücü" htmlFor="kw" hint="Ruhsatta yazan motor gücü. Elektrikli araçlarda silindir hacmi yerine kW esas alınır.">
                  <NumberInput id="kw" value={s.kw} onChange={(v) => set("kw", v)} suffix="kW" />
                </Field>
              ) : (
                <Field label="Motor silindir hacmi" htmlFor="cc" hint="Ruhsattaki silindir hacmi (ör. 1.6 motor ≈ 1.598 cm³).">
                  <NumberInput id="cc" value={s.cc} onChange={(v) => set("cc", v)} suffix="cm³" />
                </Field>
              )}
              <Field label="Model yılı" htmlFor="model" hint={`Araç yaşı: ${Math.max(1, p.year - s.model + 1)} (${p.year} vergi yılında)`}>
                <Select id="model" value={s.model} onChange={(e) => set("model", Number(e.target.value))}>
                  {years.map((y) => <option key={y} value={y}>{y}</option>)}
                </Select>
              </Field>
              <Field label="İlk tescil tarihi">
                <Segmented value={s.tescil} onChange={(v) => set("tescil", v)} options={[{ value: "sonra", label: "1.1.2018 ve sonrası" }, { value: "once", label: "2018 öncesi" }]} />
              </Field>
              {s.tescil === "sonra" && (
                <Field label="Taşıt değeri (ilk iktisap, ÖTV matrahı)" htmlFor="deger" hint="Faturada yer alan ÖTV ve KDV hariç bedel. Bilmiyorsanız satıcıdan veya faturadan öğrenebilirsiniz.">
                  <NumberInput id="deger" value={s.deger} onChange={(v) => set("deger", v)} />
                </Field>
              )}
            </>
          )}
          <SourceLine source={p.mtv.source} note={p.mtv.note} />
        </>
      }
      result={
        err ? <Empty>{err}</Empty> : !r ? <Empty>Araç bilgilerini girin.</Empty> : !r.ok ? (
          <>
            <ResultHeader title="MTV" params={p} summary="Hesaplama yapılamadı" status={r.status} />
            <Notice tone="warn" title="Bu araç için hesaplama henüz yayında değil">
              {r.reason} Doğruluğunu teyit etmediğimiz bir tutarı kesin sonuç gibi göstermiyoruz. Güncel tutarı Gelir İdaresi Başkanlığı'nın MTV sorgulama ekranından öğrenebilirsiniz.
            </Notice>
          </>
        ) : (
          <>
            <ResultHeader title="MTV hesaplama" params={p} summary={`${r.row.label}, ${s.model} model → ${fmtTL(r.annual)}/yıl`} status={r.status} />
            {r.status !== "kesin" && r.status !== "tahmin" && (
              <Notice tone="warn">Bu tarife hücresi ikincil kaynaklardan derlendi ve resmî tebliğ metniyle karşılaştırma bekliyor. <StatusBadge status={r.status} className="ml-1 align-middle" /></Notice>
            )}
            <div className="grid gap-3 sm:grid-cols-3">
              <Stat emphasis label={`${p.year} yıllık MTV`} value={fmtTL(r.annual)} />
              <Stat label="Ocak taksiti" value={fmtTL(r.installment)} />
              <Stat label="Temmuz taksiti" value={fmtTL(r.installment)} />
            </div>
            <div className="rounded-md border px-4">
              <Row label="Tarife satırı" value={r.row.label + (electric ? ` (${r.row.minKw}–${r.row.maxKw ?? "∞"} kW)` : "")} />
              <Row label="Değer dilimi" value={s.tescil === "sonra" ? r.bandLabel : "2018 öncesi tescil — ilk sütun"} />
              <Row label="Araç yaşı" value={`${r.age} (${AGE_COLUMNS[r.ageColumn]})`} />
              <Row label="Tarife tutarı" value={fmtTL(r.tariffAmount)} />
              {r.electricFactor != null && <Row label="Elektrikli araç oranı" value={`× %${pc(r.electricFactor)}`} />}
              <Row label="Yıllık MTV" value={fmtTL(r.annual)} strong />
            </div>
            <div>
              <h3 className="mb-1 text-sm font-semibold">Araç yaşının etkisi</h3>
              <p className="mb-3 text-xs text-muted-foreground">Aynı satır ve değer diliminde, yaş sütunlarına göre yıllık MTV.</p>
              <div className="grid grid-cols-5 gap-2">
                {r.byAge.map((v, i) => (
                  <div key={i} className={cn("rounded-md border p-2.5 text-center", i === r!.ageColumn ? "border-accent bg-accent/[.07]" : "")}>
                    <div className="text-[11px] text-muted-foreground">{AGE_COLUMNS[i]}</div>
                    <div className="mt-1 text-sm font-semibold tnum">{v != null ? fmtTL(v).replace(",00", "") : "—"}</div>
                  </div>
                ))}
              </div>
            </div>
            {scen.length > 0 && (
              <div className="rounded-md border bg-muted/30 p-4">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold">{FORECAST.targetYear} tahmini MTV</h3>
                  <StatusBadge status="tahmin" />
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {scen.map((x) => (
                    <div key={x.sc} className="rounded-md border bg-surface p-3">
                      <div className="text-[11px] text-muted-foreground">{FORECAST.scenarios[x.sc].label}</div>
                      <div className="mt-1 text-sm font-semibold tnum">{x.v != null ? fmtTL(x.v) : "—"}</div>
                    </div>
                  ))}
                </div>
                <p className="mt-2 text-xs text-muted-foreground">Yaş sütunu geçişi dikkate alınmamıştır; aracınız 2027'de bir üst yaş grubuna geçerse tutar daha düşük olur.</p>
              </div>
            )}
            {p.status !== "tahmin" && (
              <p className="text-xs text-muted-foreground">
                Geçmiş yılla karşılaştırma: {p.year} tutarları {prevYear} tutarlarına göre %{(feeRate * 100).toLocaleString("tr-TR")} artırıldı; aynı araç için {prevYear} MTV'si yaklaşık {fmtTL(Math.round(r.annual / (1 + feeRate)))} idi (yaş sütunu değişimi hariç).
              </p>
            )}
            <Disclaimer params={p} />
          </>
        )
      }
    />
  );
}
