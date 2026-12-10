import Link from "next/link";
import { ArrowRight, TrendingUp } from "lucide-react";
import { FORECAST, groupRate, type ForecastCard as FC, type Scenario } from "@/lib/forecast";
import { fmtTL } from "@/lib/utils";
import { StatusBadge } from "../ui/primitives";

const CONF: Record<string, string> = { dusuk: "Düşük güven", orta: "Orta güven", yuksek: "Yüksek güven" };

export function ForecastCardView({ card, scenario = "yuksek", compact }: { card: FC; scenario?: Scenario; compact?: boolean }) {
  const group = FORECAST.groups.find((g) => g.id === card.group)!;
  const rate = groupRate(card.group, scenario);
  const next = card.current * (1 + rate);
  return (
    <div className="card flex flex-col p-5 transition hover:shadow-lift">
      <div className="flex items-start justify-between gap-3">
        <div className="text-sm font-medium leading-5">{card.title}</div>
        <StatusBadge status="tahmin" />
      </div>
      <div className="mt-4 flex items-end gap-3">
        <div>
          <div className="text-[11px] text-muted-foreground">{FORECAST.baseYear}</div>
          <div className="text-sm tnum text-muted-foreground line-through decoration-muted-foreground/40">{fmtTL(card.current)}</div>
        </div>
        <ArrowRight className="mb-1 h-4 w-4 text-muted-foreground" />
        <div>
          <div className="text-[11px] text-muted-foreground">{FORECAST.targetYear} tahmini</div>
          <div className="text-xl font-semibold tracking-tight tnum">{fmtTL(Math.round(next * 100) / 100)}</div>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
        <span className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-2 py-0.5 font-medium text-accent"><TrendingUp className="h-3 w-3" /> %{(rate * 100).toLocaleString("tr-TR", { maximumFractionDigits: 2 })}</span>
        <span className="text-muted-foreground">{FORECAST.scenarios[scenario].label} · {CONF[group.confidence]}</span>
      </div>
      {!compact && <p className="mt-3 text-xs leading-5 text-muted-foreground">{group.basis}</p>}
      <div className="mt-auto flex items-center justify-between pt-4 text-xs text-muted-foreground">
        <span>Hesaplama: {new Date(FORECAST.calculatedAt).toLocaleDateString("tr-TR")}</span>
        <Link href={card.href} className="font-medium text-accent hover:underline">Hesapla →</Link>
      </div>
    </div>
  );
}
