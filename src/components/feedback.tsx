"use client";
import * as React from "react";
import { MessageSquareWarning } from "lucide-react";
import { Button, inputClass } from "./ui/primitives";

// Statik (FTP) dağıtımda sunucu yoktur. Sıralama:
//  1) NEXT_PUBLIC_FEEDBACK_ENDPOINT tanımlıysa (ör. Formspree) oraya gönderilir.
//  2) Değilse ve tam sürüm çalışıyorsa /api/feedback kullanılır.
//  3) Hiçbiri yoksa e-posta (mailto) bağlantısı gösterilir.
const ENDPOINT = process.env.NEXT_PUBLIC_FEEDBACK_ENDPOINT || "";
const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "info@melihcan.net";
const HAS_SERVER = process.env.NEXT_PUBLIC_HAS_SERVER === "1";

/** Sayfa bazlı geri bildirim formu. */
export function FeedbackForm({ page }: { page: string }) {
  const [open, setOpen] = React.useState(false);
  const [state, setState] = React.useState<"idle" | "sending" | "ok" | "err">("idle");
  const [msg, setMsg] = React.useState("");
  const target = ENDPOINT || (HAS_SERVER ? "/api/feedback" : "");

  // Sunucu veya form servisi yoksa: e-posta bağlantısı.
  if (!target) {
    if (!CONTACT_EMAIL) return null;
    const href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Geri bildirim: " + page)}`;
    return <a href={href} className="no-print inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><MessageSquareWarning className="h-4 w-4" /> Bu sayfada hata mı gördünüz? E-posta ile bildirin</a>;
  }

  if (!open) return <button onClick={() => setOpen(true)} className="no-print inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><MessageSquareWarning className="h-4 w-4" /> Bu sayfada hata mı gördünüz? Bize bildirin</button>;
  return (
    <form
      className="no-print card max-w-xl space-y-3 p-5"
      onSubmit={async (e) => {
        e.preventDefault();
        setState("sending");
        const fd = new FormData(e.currentTarget);
        try {
          const r = await fetch(target, { method: "POST", headers: { "content-type": "application/json", accept: "application/json" }, body: JSON.stringify({ page, message: fd.get("message"), email: fd.get("email") || undefined }) });
          setState(r.ok ? "ok" : "err");
          if (!r.ok) setMsg((await r.json().catch(() => ({}))).error ?? "Gönderilemedi");
        } catch { setState("err"); setMsg("Bağlantı hatası"); }
      }}
    >
      {state === "ok" ? <p className="text-sm">Teşekkürler, bildiriminiz iletildi.</p> : (
        <>
          <label className="block text-sm font-medium" htmlFor="fb-message">Bildiriminiz</label>
          <textarea id="fb-message" name="message" required minLength={10} maxLength={2000} rows={4} className={`${inputClass} h-auto py-2`} />
          <label className="block text-sm font-medium" htmlFor="fb-email">E-posta (isteğe bağlı)</label>
          <input id="fb-email" name="email" type="email" className={inputClass} />
          {state === "err" && <p className="text-sm text-rose-600">{msg}</p>}
          <Button type="submit" disabled={state === "sending"}>{state === "sending" ? "Gönderiliyor…" : "Gönder"}</Button>
        </>
      )}
    </form>
  );
}
