"use client";
import * as React from "react";

// Reklamlar yalnızca NEXT_PUBLIC_ADSENSE_CLIENT (ör. "ca-pub-1234567890123456") ve ilgili
// reklam birimi kimliği tanımlıysa görünür. Anahtar girilene kadar hiçbir reklam alanı render edilmez.
const CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "";
const SLOTS: Record<string, string> = {
  icerik: process.env.NEXT_PUBLIC_ADSENSE_SLOT_ICERIK || "",
  liste: process.env.NEXT_PUBLIC_ADSENSE_SLOT_LISTE || "",
  alt: process.env.NEXT_PUBLIC_ADSENSE_SLOT_ALT || "",
};
export const ADS_ENABLED = !!CLIENT;

/** Yeniden değerlendirilebilir reklam alanı. Anahtar/slot yoksa null döner (görünmez). */
export function AdSlot({ name, className }: { name: keyof typeof SLOTS; className?: string }) {
  const slot = SLOTS[name];
  const ref = React.useRef<HTMLModElement>(null);
  const pushed = React.useRef(false);
  React.useEffect(() => {
    if (!CLIENT || !slot || pushed.current) return;
    try {
      // @ts-expect-error adsbygoogle global
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushed.current = true;
    } catch { /* script henüz yüklenmedi */ }
  }, [slot]);
  if (!CLIENT || !slot) return null;
  return (
    <aside className={className} aria-label="Reklam">
      <div className="mx-auto max-w-3xl overflow-hidden rounded-lg border border-dashed border-border/60 bg-muted/20">
        <ins
          ref={ref}
          className="adsbygoogle"
          style={{ display: "block", minHeight: 90 }}
          data-ad-client={CLIENT}
          data-ad-slot={slot}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
}
