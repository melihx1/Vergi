"use client";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { buttonClass } from "@/components/ui/primitives";

type State = { error?: string; ok?: boolean } | undefined;
type Action = (prev: State, f: FormData) => Promise<State>;

function Submit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={buttonClass("primary")}>
      {pending ? "Kaydediliyor…" : label}
    </button>
  );
}

/** Sunucu eylemini çalıştıran, hatayı gösteren basit form sarmalayıcısı. */
export function ActionForm({ action, submitLabel = "Kaydet", children, className }: { action: Action; submitLabel?: string; children: React.ReactNode; className?: string }) {
  const [state, run] = useActionState<State, FormData>(action, undefined);
  return (
    <form action={run} className={className ?? "space-y-4"}>
      {children}
      {state?.error && <p role="alert" className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-300">{state.error}</p>}
      {state?.ok && <p className="text-sm text-emerald-600">Kaydedildi.</p>}
      <Submit label={submitLabel} />
    </form>
  );
}
