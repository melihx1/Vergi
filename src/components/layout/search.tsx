"use client";
import { Search, ArrowRight, BookOpen } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { CALCULATORS } from "@/lib/registry";
import { GUIDES } from "@/data/content/guides";
import { CalcIcon } from "../icons";
import { cn } from "@/lib/utils";

const norm = (s: string) =>
  s.toLocaleLowerCase("tr-TR").replace(/[ıİ]/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c");

type Item = { href: string; title: string; sub: string; icon?: string; kind: "arac" | "rehber" | "sayfa" };
const ITEMS: Item[] = [
  ...CALCULATORS.map((c) => ({ href: `/${c.slug}`, title: c.name, sub: c.short + " " + c.keywords.join(" "), icon: c.icon, kind: "arac" as const })),
  ...GUIDES.map((g) => ({ href: `/vergi-rehberi/${g.slug}`, title: `${g.title} rehberi`, sub: g.summary, kind: "rehber" as const })),
  { href: "/2027-vergi-artislari", title: "2027 vergi artışları ve tahminler", sub: "zam mtv harç pasaport 2027", kind: "sayfa" },
  { href: "/vergi-karsilastirma", title: "Yıllar arası vergi karşılaştırma", sub: "2024 2025 2026 2027 karşılaştır", kind: "sayfa" },
  { href: "/vergi-takvimi-2027", title: "Vergi takvimi", sub: "beyan ödeme tarih son gün", kind: "sayfa" },
];

export function SearchBox({ size = "lg", autoFocus }: { size?: "lg" | "sm"; autoFocus?: boolean }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);
  const results = useMemo(() => {
    const n = norm(q.trim());
    if (!n) return ITEMS.filter((i) => i.kind === "arac").slice(0, 6);
    const terms = n.split(/\s+/);
    return ITEMS.map((i) => {
      const hay = norm(i.title + " " + i.sub);
      const score = terms.reduce((a, t) => a + (hay.includes(t) ? (norm(i.title).includes(t) ? 3 : 1) : -5), 0);
      return { i, score };
    })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 7)
      .map((x) => x.i);
  }, [q]);
  useEffect(() => {
    const h = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  return (
    <div ref={ref} className="relative w-full">
      <div className={cn("flex items-center gap-3 rounded-lg border bg-surface shadow-lift transition focus-within:border-accent focus-within:ring-4 focus-within:ring-accent/15", size === "lg" ? "h-14 px-4" : "h-10 px-3")}>
        <Search className={cn("shrink-0 text-muted-foreground", size === "lg" ? "h-5 w-5" : "h-4 w-4")} />
        <input
          autoFocus={autoFocus}
          value={q}
          role="combobox"
          aria-expanded={open}
          aria-controls="arama-sonuclari"
          aria-label="Hesaplama aracı veya vergi ara"
          placeholder={size === "lg" ? "Ne hesaplamak istiyorsunuz? Örn. maaş, MTV, kira vergisi…" : "Ara…"}
          className={cn("h-full w-full bg-transparent text-foreground outline-none placeholder:text-muted-foreground/70", size === "lg" ? "text-[16px]" : "text-sm")}
          onFocus={() => setOpen(true)}
          onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(0); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
            if (e.key === "Enter" && results[active]) { setOpen(false); router.push(results[active].href); }
            if (e.key === "Escape") setOpen(false);
          }}
        />
        {size === "lg" && <kbd className="hidden rounded border bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground sm:block">Enter</kbd>}
      </div>
      {open && results.length > 0 && (
        <ul id="arama-sonuclari" role="listbox" className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-lg border bg-surface p-1.5 text-left shadow-lift animate-fade-up">
          {!q && <li className="px-3 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Popüler araçlar</li>}
          {results.map((r, idx) => (
            <li key={r.href} role="option" aria-selected={idx === active}>
              <Link
                href={r.href}
                onClick={() => setOpen(false)}
                onMouseEnter={() => setActive(idx)}
                className={cn("flex items-center gap-3 rounded-md px-3 py-2.5 text-sm", idx === active && "bg-muted")}
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-accent/10 text-accent">
                  {r.icon ? <CalcIcon name={r.icon} className="h-4 w-4" /> : <BookOpen className="h-4 w-4" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{r.title}</span>
                  <span className="block truncate text-xs text-muted-foreground">{r.kind === "arac" ? r.sub.split(" ").slice(0, 8).join(" ") : r.sub}</span>
                </span>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
