"use client";
import * as React from "react";
import { Check as CheckIcon, Link2, Share2, Printer, Bookmark } from "lucide-react";
import type { YearParams } from "@/lib/types";
import { projectParams, FORECAST, type Scenario } from "@/lib/forecast";
import { Button, Card, Notice, Select, StatusBadge } from "../ui/primitives";
import { cn } from "@/lib/utils";

export type ParamsMap = Record<number, YearParams>;
export interface CalcProps {
  params: ParamsMap;
}

/* ---------- URL ile paylaşılabilir durum ---------- */
const isPreview = () => typeof window !== "undefined" && (window as unknown as { __PREVIEW__?: boolean }).__PREVIEW__ === true;
function readQuery(): URLSearchParams {
  if (typeof window === "undefined" || isPreview()) return new URLSearchParams();
  const h = window.location.hash;
  if (h.startsWith("#/")) {
    const i = h.indexOf("?");
    return new URLSearchParams(i >= 0 ? h.slice(i + 1) : "");
  }
  return new URLSearchParams(window.location.search);
}
function writeQuery(q: URLSearchParams) {
  if (isPreview()) return;
  const qs = q.toString();
  const h = window.location.hash;
  if (h.startsWith("#/")) {
    const path = h.split("?")[0];
    history.replaceState(null, "", `${window.location.pathname}${window.location.search}${path}${qs ? "?" + qs : ""}`);
  } else {
    history.replaceState(null, "", `${window.location.pathname}${qs ? "?" + qs : ""}`);
  }
}

type Prim = string | number | boolean | null;
type Widen<T> = { [K in keyof T]: T[K] extends boolean ? boolean : T[K] extends string ? string : T[K] };
export function useShareableState<D extends Record<string, Prim>>(initial: D) {
  type T = Widen<D>;
  const defaults = initial as unknown as T;
  const [state, setState] = React.useState<T>(defaults);
  const loaded = React.useRef(false);
  React.useEffect(() => {
    const q = readQuery();
    const next = { ...defaults } as Record<string, Prim>;
    for (const k of Object.keys(defaults)) {
      const raw = q.get(k);
      if (raw == null) continue;
      const d = (defaults as Record<string, Prim>)[k];
      next[k] = typeof d === "number" || d === null ? (Number.isFinite(Number(raw)) ? Number(raw) : d) : typeof d === "boolean" ? raw === "1" : raw;
    }
    setState(next as T);
    loaded.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  React.useEffect(() => {
    if (!loaded.current) return;
    const t = setTimeout(() => {
      const q = new URLSearchParams();
      for (const [k, v] of Object.entries(state)) {
        if (v === (defaults as Record<string, Prim>)[k] || v == null) continue;
        q.set(k, typeof v === "boolean" ? (v ? "1" : "0") : String(v));
      }
      writeQuery(q);
    }, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);
  const set = React.useCallback(<K extends keyof T>(k: K, v: T[K]) => setState((s) => ({ ...s, [k]: v })), []);
  return [state, set, setState] as const;
}

/* ---------- Yıl / senaryo seçimi ---------- */
export type YearKey = string; // "2026" | "2027-orta"
export function resolveParams(map: ParamsMap, key: YearKey): YearParams {
  if (key.startsWith(`${FORECAST.targetYear}-`)) {
    const s = key.split("-")[1] as Scenario;
    return projectParams(s, map[FORECAST.baseYear]);
  }
  return map[Number(key)] ?? map[FORECAST.baseYear];
}
export function YearSelect({ map, value, onChange, id, includeForecast = true, minYear }: { map: ParamsMap; value: YearKey; onChange: (v: YearKey) => void; id?: string; includeForecast?: boolean; minYear?: number }) {
  const years = Object.keys(map).map(Number).filter((y) => !minYear || y >= minYear).sort((a, b) => b - a);
  return (
    <Select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
      {includeForecast && (
        <optgroup label={`${FORECAST.targetYear} (tahmin)`}>
          <option value={`${FORECAST.targetYear}-dusuk`}>{FORECAST.targetYear} · düşük artış senaryosu</option>
          <option value={`${FORECAST.targetYear}-orta`}>{FORECAST.targetYear} · orta artış senaryosu</option>
          <option value={`${FORECAST.targetYear}-yuksek`}>{FORECAST.targetYear} · yüksek artış senaryosu</option>
        </optgroup>
      )}
      <optgroup label="Yürürlükteki / geçmiş yıllar">
        {years.map((y) => (
          <option key={y} value={String(y)}>{y}</option>
        ))}
      </optgroup>
    </Select>
  );
}

/* ---------- Sonuç başlığı ve eylemler ---------- */
const HISTORY_KEY = "hesaplama-gecmisi";
export interface HistoryEntry { title: string; href: string; summary: string; at: string }
export function readHistory(): HistoryEntry[] {
  try { return JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]"); } catch { return []; }
}
export function saveHistory(e: HistoryEntry) {
  try {
    const list = [e, ...readHistory().filter((x) => x.href !== e.href)].slice(0, 30);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
    return true;
  } catch { return false; }
}

export function ResultHeader({ title, params, summary, status }: { title: string; params: YearParams; summary: string; status?: YearParams["status"] }) {
  const [copied, setCopied] = React.useState<"link" | "save" | null>(null);
  const flash = (k: "link" | "save") => { setCopied(k); setTimeout(() => setCopied(null), 1600); };
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <h2 className="text-base font-semibold">Sonuç</h2>
        <span className="text-sm text-muted-foreground">· {params.year} vergi yılı</span>
        <StatusBadge status={status ?? params.status} />
      </div>
      <div className="no-print flex gap-1.5">
        <Button variant="outline" size="sm" onClick={async () => {
          const url = window.location.href;
          const shareData = { title: `${title} · Güncel Vergiler`, text: `${title} sonucunu Güncel Vergiler'de ücretsiz hesapladım 👇`, url };
          try {
            if (typeof navigator !== "undefined" && navigator.share) { await navigator.share(shareData); return; }
            await navigator.clipboard.writeText(url); flash("link");
          } catch (e) {
            // Kullanıcı paylaşımı iptal ettiyse (AbortError) sessiz geç; değilse bağlantıyı kopyala
            if ((e as Error)?.name !== "AbortError") { try { await navigator.clipboard.writeText(url); flash("link"); } catch {} }
          }
        }} title="Paylaş veya bağlantıyı kopyala">
          {copied === "link" ? <CheckIcon className="h-3.5 w-3.5 text-accent" /> : <Share2 className="h-3.5 w-3.5" />} Paylaş
        </Button>
        {!isPreview() && (
          <Button variant="outline" size="sm" onClick={() => window.print()} title="Yazdır veya PDF olarak kaydet">
            <Printer className="h-3.5 w-3.5" /> PDF
          </Button>
        )}
        <Button variant="outline" size="sm" onClick={() => saveHistory({ title, href: window.location.pathname + window.location.search + window.location.hash, summary, at: new Date().toISOString() }) && flash("save")} title="Bu cihazda hesaplama geçmişine kaydet">
          {copied === "save" ? <CheckIcon className="h-3.5 w-3.5 text-accent" /> : <Bookmark className="h-3.5 w-3.5" />} Kaydet
        </Button>
      </div>
    </div>
  );
}

export function CalcLayout({ form, result, className }: { form: React.ReactNode; result: React.ReactNode; className?: string }) {
  return (
    <div className={cn("calc-layout grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]", className)}>
      <Card className="h-fit p-5 sm:p-6 lg:sticky lg:top-20">
        <div className="space-y-5">{form}</div>
      </Card>
      <Card className="p-5 sm:p-6">
        <div className="space-y-5">{result}</div>
      </Card>
    </div>
  );
}

export function Disclaimer({ params, extra }: { params: YearParams; extra?: React.ReactNode }) {
  return (
    <div className="space-y-3">
      {params.status === "tahmin" && (
        <Notice tone="info" title="Tahmini hesaplama">
          {params.year} tutarları henüz kesinleşmedi. Sonuç, seçtiğiniz senaryodaki varsayımlara dayanır ve resmî tutar açıklandığında değişecektir.
        </Notice>
      )}
      {extra}
      <p className="text-xs leading-5 text-muted-foreground">
        Bu hesaplama bilgilendirme amaçlıdır; resmî vergi tahakkuku veya kişiye özel mali müşavirlik hizmeti değildir. Kullanılan vergi yılı: <strong>{params.year}</strong>.
      </p>
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="grid min-h-[220px] place-items-center rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">{children}</div>;
}
