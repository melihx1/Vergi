"use client";
import * as React from "react";
import { cn, parseTrNumber } from "@/lib/utils";
import { inputClass } from "./primitives";

const fmt = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 });

/** Türkçe sayı biçimli (1.234.567,89) para girişi. */
export function NumberInput({
  value, onChange, suffix = "TL", id, min = 0, placeholder, className, ariaLabel,
}: { value: number | null; onChange: (v: number | null) => void; suffix?: string; id?: string; min?: number; placeholder?: string; className?: string; ariaLabel?: string }) {
  const [text, setText] = React.useState(value == null || Number.isNaN(value) ? "" : fmt.format(value));
  const focused = React.useRef(false);
  React.useEffect(() => {
    if (!focused.current) setText(value == null || Number.isNaN(value) ? "" : fmt.format(value));
  }, [value]);
  return (
    <div className="relative">
      <input
        id={id}
        aria-label={ariaLabel}
        inputMode="decimal"
        autoComplete="off"
        className={cn(inputClass, suffix && "pr-12", className)}
        value={text}
        placeholder={placeholder}
        onFocus={() => (focused.current = true)}
        onBlur={() => {
          focused.current = false;
          const n = parseTrNumber(text);
          setText(Number.isFinite(n) ? fmt.format(n) : "");
        }}
        onChange={(e) => {
          const t = e.target.value.replace(/[^\d.,]/g, "");
          setText(t);
          const n = parseTrNumber(t);
          onChange(Number.isFinite(n) && n >= min ? n : null);
        }}
      />
      {suffix && <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">{suffix}</span>}
    </div>
  );
}
