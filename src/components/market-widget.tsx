"use client";
import * as React from "react";
import { TrendingUp, CircleDollarSign, Coins, Percent } from "lucide-react";
import { MARKET } from "@/lib/site";

// Döviz: Frankfurter (ECB gösterge, anahtarsız, CORS açık) — ziyaretçinin tarayıcısından çekilir.
// Altın: ons fiyatı (anahtarsız) × USD/TRY ile YAKLAŞIK hesaplanır.
// Faiz: TCMB politika faizi tarihli referans (site.ts > MARKET).
// Statik önizlemede (file://) ağ yok; widget sessizce gizlenir. Yatırım tavsiyesi değildir.

type Fx = { usd: number; eur: number; gbp: number; date: string };

const TRY = (n: number, d = 2) =>
  n.toLocaleString("tr-TR", { minimumFractionDigits: d, maximumFractionDigits: d });

export function MarketWidget() {
  const [fx, setFx] = React.useState<Fx | null>(null);
  const [gram, setGram] = React.useState<number | null>(null);
  const [err, setErr] = React.useState(false);
  const [preview, setPreview] = React.useState(false);

  React.useEffect(() => {
    if (typeof window !== "undefined" && (window as unknown as { __PREVIEW__?: boolean }).__PREVIEW__) { setPreview(true); return; }
    let alive = true;
    // Döviz: base=TRY -> 1 TRY kaç USD/EUR/GBP; tersi alınarak 1 birim kaç TL bulunur.
    fetch("https://api.frankfurter.dev/v1/latest?base=TRY&symbols=USD,EUR,GBP", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (!alive || !j || !j.rates) { setErr(true); return; }
        const usd = 1 / j.rates.USD, eur = 1 / j.rates.EUR, gbp = 1 / j.rates.GBP;
        setFx({ usd, eur, gbp, date: j.date });
        // Altın: ons USD fiyatı × USD/TRY / 31.1035 = gram altın (yaklaşık, 24 ayar)
        fetch("https://api.gold-api.com/price/XAU", { cache: "no-store" })
          .then((r) => (r.ok ? r.json() : null))
          .then((g) => { if (alive && g && typeof g.price === "number") setGram((g.price * usd) / 31.1035); })
          .catch(() => {});
      })
      .catch(() => { if (alive) setErr(true); });
    return () => { alive = false; };
  }, []);

  if (preview) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-dashed bg-surface px-4 py-3 text-xs text-muted-foreground">
        <TrendingUp className="h-4 w-4 text-accent" />
        Döviz · altın · faiz şeridi — canlı veriler yayındaki sitede görünür.
      </div>
    );
  }
  if (err && !fx) return null; // ağ yoksa hiç gösterme
  if (!fx) {
    return (
      <div className="h-[46px] animate-pulse rounded-xl border bg-surface" aria-hidden />
    );
  }

  const asOf = MARKET.tcmbAsOf.split("-").reverse().join(".");
  const Item = ({ icon, label, value, hint }: { icon: React.ReactNode; label: string; value: string; hint?: string }) => (
    <div className="flex items-center gap-2.5 whitespace-nowrap px-3.5 py-2">
      <span className="text-accent">{icon}</span>
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-sm font-semibold tabular-nums">{value}</span>
      {hint && <span className="text-[10px] uppercase tracking-wide text-muted-foreground/60">{hint}</span>}
    </div>
  );

  return (
    <div className="rounded-xl border bg-surface">
      <div className="flex flex-wrap items-center divide-x">
        <div className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-muted-foreground">
          <TrendingUp className="h-3.5 w-3.5 text-accent" /> Piyasa
        </div>
        <Item icon={<CircleDollarSign className="h-4 w-4" />} label="Dolar" value={`₺${TRY(fx.usd)}`} />
        <Item icon={<CircleDollarSign className="h-4 w-4" />} label="Euro" value={`₺${TRY(fx.eur)}`} />
        <Item icon={<CircleDollarSign className="h-4 w-4" />} label="Sterlin" value={`₺${TRY(fx.gbp)}`} />
        {gram != null && (
          <Item icon={<Coins className="h-4 w-4" />} label="Gram altın" value={`₺${TRY(gram, 0)}`} hint="yaklaşık" />
        )}
        <Item icon={<Percent className="h-4 w-4" />} label="TCMB faizi" value={`%${TRY(MARKET.tcmbPolicyRate, 2)}`} hint={`${asOf} itibarıyla`} />
      </div>
      <div className="border-t px-3.5 py-1.5 text-[10px] leading-tight text-muted-foreground/70">
        Döviz: ECB gösterge kuru ({fx.date}) · Altın: ons×kur ile yaklaşık hesaplanır · Faiz: TCMB politika faizi.
        Veriler bilgilendirme amaçlıdır, yatırım tavsiyesi değildir.
      </div>
    </div>
  );
}
