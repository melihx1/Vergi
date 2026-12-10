import * as React from "react";
import { cn } from "@/lib/utils";
import type { DataStatus, SourceRef } from "@/lib/types";

export function Card({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("card", className)} {...p} />;
}

type BtnVariant = "primary" | "accent" | "outline" | "ghost";
export function buttonClass(variant: BtnVariant = "primary", size: "sm" | "md" | "lg" = "md") {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-md font-medium transition-all disabled:pointer-events-none disabled:opacity-50 active:scale-[.98]",
    size === "sm" && "h-8 px-3 text-sm",
    size === "md" && "h-10 px-4 text-sm",
    size === "lg" && "h-12 px-6 text-[15px]",
    variant === "primary" && "bg-primary text-primary-foreground hover:opacity-90 shadow-sm",
    variant === "accent" && "bg-accent text-accent-foreground hover:brightness-110 shadow-sm",
    variant === "outline" && "border bg-surface hover:bg-muted",
    variant === "ghost" && "hover:bg-muted",
  );
}
export function Button({ variant, size, className, ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; size?: "sm" | "md" | "lg" }) {
  return <button className={cn(buttonClass(variant, size), className)} {...p} />;
}

export function Badge({ className, tone = "neutral", ...p }: React.HTMLAttributes<HTMLSpanElement> & { tone?: "neutral" | "green" | "amber" | "blue" | "red" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium",
        tone === "neutral" && "bg-muted text-muted-foreground",
        tone === "green" && "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
        tone === "amber" && "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
        tone === "blue" && "border-sky-500/25 bg-sky-500/10 text-sky-700 dark:text-sky-300",
        tone === "red" && "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300",
        className,
      )}
      {...p}
    />
  );
}

const STATUS: Record<DataStatus, { label: string; tone: "green" | "amber" | "blue" | "red"; title: string }> = {
  kesin: { label: "Resmî", tone: "green", title: "Mevzuata dayanan, yürürlükteki tutar" },
  "dogrulama-bekliyor": { label: "Doğrulama bekliyor", tone: "amber", title: "İkincil kaynaklardan derlendi; resmî metinle karşılaştırma bekliyor" },
  tahmin: { label: "Tahmin", tone: "blue", title: "Kesinleşmemiş, senaryoya dayalı tahmini değer" },
  eksik: { label: "Veri yok", tone: "red", title: "Bu değer veri setine henüz girilmedi" },
};
export function StatusBadge({ status, className }: { status: DataStatus; className?: string }) {
  const s = STATUS[status];
  return (
    <Badge tone={s.tone} title={s.title} className={className}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {s.label}
    </Badge>
  );
}

export function SourceLine({ source, note, className }: { source?: SourceRef; note?: string; className?: string }) {
  if (!source && !note) return null;
  return (
    <p className={cn("text-xs leading-5 text-muted-foreground", className)}>
      {source && (
        <>
          Dayanak:{" "}
          {source.url ? (
            <a href={source.url} target="_blank" rel="noopener noreferrer nofollow" className="underline underline-offset-2 hover:text-foreground">
              {source.title}
            </a>
          ) : (
            source.title
          )}
          {source.date && ` (${new Date(source.date).toLocaleDateString("tr-TR")})`}.{" "}
        </>
      )}
      {note}
    </p>
  );
}

export function Field({ label, hint, htmlFor, children, className }: { label: string; hint?: React.ReactNode; htmlFor?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={htmlFor} className="block text-[13px] font-medium text-foreground/85">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export const inputClass =
  "h-11 w-full rounded-md border border-input bg-surface px-3 text-[15px] tnum shadow-sm outline-none transition placeholder:text-muted-foreground/60 focus:border-accent focus:ring-4 focus:ring-accent/15";

export function Select({ className, ...p }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select className={cn(inputClass, "appearance-none pr-9", className)} {...p} />
      <svg aria-hidden className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" viewBox="0 0 20 20" fill="currentColor">
        <path d="M5.23 7.21a.75.75 0 011.06.02L10 11.06l3.71-3.83a.75.75 0 111.08 1.04l-4.25 4.39a.75.75 0 01-1.08 0L5.21 8.27a.75.75 0 01.02-1.06z" />
      </svg>
    </div>
  );
}

export function Segmented<T extends string | number>({
  value, onChange, options, className, ariaLabel,
}: { value: T; onChange: (v: T) => void; options: { value: T; label: React.ReactNode; disabled?: boolean }[]; className?: string; ariaLabel?: string }) {
  return (
    <div role="radiogroup" aria-label={ariaLabel} className={cn("inline-flex w-full flex-wrap gap-1 rounded-md border bg-muted/60 p-1", className)}>
      {options.map((o) => (
        <button
          type="button"
          role="radio"
          aria-checked={o.value === value}
          disabled={o.disabled}
          key={String(o.value)}
          onClick={() => onChange(o.value)}
          className={cn(
            "flex-1 whitespace-nowrap rounded-[7px] px-3 py-1.5 text-[13px] font-medium transition disabled:opacity-40",
            o.value === value ? "bg-surface text-foreground shadow-sm ring-1 ring-border" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Check({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-md border bg-surface p-3 text-sm transition hover:bg-muted/50">
      <input type="checkbox" className="mt-0.5 h-4 w-4 accent-[hsl(var(--accent))]" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>
        <span className="font-medium">{label}</span>
        {hint && <span className="mt-0.5 block text-xs text-muted-foreground">{hint}</span>}
      </span>
    </label>
  );
}

export function Stat({ label, value, sub, emphasis, className }: { label: string; value: React.ReactNode; sub?: React.ReactNode; emphasis?: boolean; className?: string }) {
  return (
    <div className={cn("rounded-md border p-4", emphasis ? "border-accent/30 bg-accent/[.06]" : "bg-surface", className)}>
      <div className="text-xs font-medium text-muted-foreground">{label}</div>
      <div className={cn("mt-1 tnum font-semibold tracking-tight", emphasis ? "text-2xl text-accent sm:text-[28px]" : "text-lg")}>{value}</div>
      {sub && <div className="mt-0.5 text-xs text-muted-foreground">{sub}</div>}
    </div>
  );
}

export function Row({ label, value, strong, muted }: { label: React.ReactNode; value: React.ReactNode; strong?: boolean; muted?: boolean }) {
  return (
    <div className={cn("flex items-baseline justify-between gap-4 border-b border-dashed py-2.5 text-sm last:border-0", muted && "text-muted-foreground")}>
      <span className={cn(strong && "font-semibold")}>{label}</span>
      <span className={cn("tnum text-right", strong && "font-semibold")}>{value}</span>
    </div>
  );
}

export function Notice({ tone = "info", title, children, className }: { tone?: "info" | "warn"; title?: string; children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "rounded-md border p-4 text-sm leading-6",
        tone === "info" && "border-sky-500/20 bg-sky-500/[.06]",
        tone === "warn" && "border-amber-500/30 bg-amber-500/[.07]",
        className,
      )}
    >
      {title && <div className="mb-1 font-semibold">{title}</div>}
      <div className="text-foreground/80">{children}</div>
    </div>
  );
}
