"use client";
import * as React from "react";
import { Users } from "lucide-react";

// Sayaç yalnızca /counter.php (PHP destekli paylaşımlı hosting) yanıt verirse görünür.
// PHP yoksa (ör. statik önizleme, Vercel) sessizce gizlenir.
export function VisitorCounter() {
  const [d, setD] = React.useState<{ today: number; total: number } | null>(null);
  React.useEffect(() => {
    let alive = true;
    // Statik önizlemede (file://) sunucu yok; gereksiz hata üretmemek için atla.
    if (typeof window !== "undefined" && (window as unknown as { __PREVIEW__?: boolean }).__PREVIEW__) return;
    fetch("/counter.php", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { if (alive && j && typeof j.total === "number") setD(j); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);
  if (!d) return null;
  const f = (n: number) => n.toLocaleString("tr-TR");
  return (
    <span className="inline-flex items-center gap-2 text-xs text-white/50">
      <Users className="h-3.5 w-3.5" />
      Bugün <strong className="font-semibold text-white/70">{f(d.today)}</strong> · Toplam <strong className="font-semibold text-white/70">{f(d.total)}</strong> ziyaretçi
    </span>
  );
}
