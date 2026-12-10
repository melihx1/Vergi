"use client";
import Link from "next/link";
import * as React from "react";
import { Trash2 } from "lucide-react";
import { readHistory, type HistoryEntry } from "../calculators/shared";
import { Button } from "../ui/primitives";
import { PageHeader } from "./common";

export function HistoryView() {
  const [items, setItems] = React.useState<HistoryEntry[] | null>(null);
  React.useEffect(() => setItems(readHistory()), []);
  return (
    <>
      <PageHeader title="Hesaplama geçmişim" lead="Kaydettiğiniz hesaplamalar yalnızca bu cihazda, tarayıcınızda saklanır. Üyelik gerekmez." crumbs={[{ href: "/hesaplama-gecmisi", label: "Hesaplama geçmişim" }]} />
      <div className="container py-10">
        {items === null ? null : items.length === 0 ? (
          <p className="text-muted-foreground">Henüz kaydedilmiş hesaplama yok. Bir hesaplama aracındaki “Kaydet” düğmesini kullanın.</p>
        ) : (
          <div className="space-y-3">
            <div className="flex justify-end"><Button variant="outline" size="sm" onClick={() => { try { localStorage.removeItem("hesaplama-gecmisi"); } catch {} setItems([]); }}><Trash2 className="h-4 w-4" /> Tümünü sil</Button></div>
            <div className="divide-y rounded-lg border bg-surface">
              {items.map((h) => {
                const href = h.href.includes("#/") ? h.href.slice(h.href.indexOf("#/") + 1) : h.href;
                return (
                  <Link key={h.href + h.at} href={href} className="flex flex-wrap items-center justify-between gap-2 p-4 hover:bg-muted/50">
                    <span><span className="block font-medium">{h.title}</span><span className="text-sm text-muted-foreground">{h.summary}</span></span>
                    <span className="text-xs text-muted-foreground">{new Date(h.at).toLocaleString("tr-TR")}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
