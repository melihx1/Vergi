"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { NAV } from "@/lib/site";
import { CALCULATORS, CATEGORY_LABEL, type CalcCategory } from "@/lib/registry";
import { CalcIcon } from "../icons";
import { cn } from "@/lib/utils";

function MegaMenu({ onNavigate }: { onNavigate: () => void }) {
  const cats = Object.keys(CATEGORY_LABEL) as CalcCategory[];
  return (
    <div className="grid gap-6 p-6 sm:grid-cols-2 lg:grid-cols-3">
      {cats.map((c) => (
        <div key={c}>
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{CATEGORY_LABEL[c]}</div>
          <ul className="space-y-0.5">
            {CALCULATORS.filter((x) => x.category === c).map((x) => (
              <li key={x.slug}>
                <Link href={`/${x.slug}`} onClick={onNavigate} className="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm hover:bg-muted">
                  <CalcIcon name={x.icon} className="h-4 w-4 text-accent" />
                  {x.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function Header() {
  const path = usePathname();
  const [mobile, setMobile] = useState(false);
  const [mega, setMega] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    setMobile(false);
    setMega(false);
  }, [path]);
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 8);
    h();
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);
  return (
    <header className={cn("sticky top-0 z-40 border-b transition-colors", scrolled ? "bg-background/85 backdrop-blur-xl" : "bg-background")}>
      <div className="container flex h-16 items-center gap-6">
        <Logo />
        <nav aria-label="Ana menü" className="hidden flex-1 items-center gap-1 lg:flex">
          {NAV.map((n, i) =>
            i === 0 ? (
              <div key={n.href} className="relative" onMouseEnter={() => setMega(true)} onMouseLeave={() => setMega(false)}>
                <Link
                  href={n.href}
                  aria-expanded={mega}
                  onFocus={() => setMega(true)}
                  className={cn("flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium text-foreground/75 transition hover:bg-muted hover:text-foreground", path === n.href && "text-foreground")}
                >
                  {n.label} <ChevronDown className="h-3.5 w-3.5" />
                </Link>
                {mega && (
                  <div className="absolute left-0 top-full w-[760px] pt-2">
                    <div className="animate-fade-up rounded-lg border bg-surface shadow-lift">
                      <MegaMenu onNavigate={() => setMega(false)} />
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                key={n.href}
                href={n.href}
                className={cn("rounded-md px-3 py-2 text-sm font-medium text-foreground/75 transition hover:bg-muted hover:text-foreground", path?.startsWith(n.href) && "bg-muted text-foreground")}
              >
                {n.label}
              </Link>
            ),
          )}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <ThemeToggle />
          <Link href="/maas-hesaplama-2027" className="ml-1 hidden h-9 items-center rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90 sm:inline-flex">
            Maaş hesapla
          </Link>
          <button className="grid h-9 w-9 place-items-center rounded-md hover:bg-muted lg:hidden" aria-label={mobile ? "Menüyü kapat" : "Menüyü aç"} aria-expanded={mobile} onClick={() => setMobile(!mobile)}>
            {mobile ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {mobile && (
        <div className="max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t bg-background lg:hidden">
          <nav aria-label="Mobil menü" className="container space-y-1 pt-4 pb-[calc(env(safe-area-inset-bottom)+6rem)]">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="block rounded-md px-3 py-2.5 text-[15px] font-medium hover:bg-muted">
                {n.label}
              </Link>
            ))}
            <div className="pt-2">
              <MegaMenu onNavigate={() => setMobile(false)} />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
