import { notFound } from "next/navigation";
import { ActionForm } from "@/components/admin/action-form";
import { Badge, Card, inputClass } from "@/components/ui/primitives";
import { db, hasDb } from "@/server/db";
import { saveTaxRecordAction } from "@/server/admin-actions";
import { fmtDate } from "@/lib/utils";

export default async function EditTaxRecord({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!hasDb()) notFound();
  const r = await db().taxRecord.findUnique({ where: { id } });
  if (!r) notFound();
  const history = await db().taxRecord.findMany({ where: { key: r.key, year: r.year }, orderBy: { version: "desc" } });
  const d = (x?: Date | null) => (x ? x.toISOString().slice(0, 10) : "");
  return (
    <>
      <h1 className="text-2xl font-semibold">{r.name} · {r.year}</h1>
      <Card className="p-6">
        <ActionForm action={saveTaxRecordAction} submitLabel="Yeni sürüm olarak kaydet">
          <input type="hidden" name="id" value={r.id} />
          <label className="block text-sm">Değer (JSON)<textarea name="value" defaultValue={JSON.stringify(r.value, null, 2)} rows={18} className={inputClass + " mt-1 h-auto py-2 font-mono text-xs"} /></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">Durum
              <select name="status" defaultValue={r.status.replace("_", "-")} className={inputClass + " mt-1"}>
                <option value="kesin">Kesin (resmî kaynak)</option><option value="dogrulama-bekliyor">Doğrulama bekliyor</option><option value="tahmin">Tahmin</option><option value="eksik">Eksik</option>
              </select>
            </label>
            <label className="block text-sm">Mevzuat referansı<input name="legalRef" defaultValue={r.legalRef ?? ""} className={inputClass + " mt-1"} /></label>
            <label className="block text-sm">Kaynak başlığı<input name="sourceTitle" defaultValue={r.sourceTitle ?? ""} className={inputClass + " mt-1"} /></label>
            <label className="block text-sm">Kaynak URL<input name="sourceUrl" type="url" defaultValue={r.sourceUrl ?? ""} className={inputClass + " mt-1"} /></label>
            <label className="block text-sm">Kaynak tarihi<input name="sourceDate" type="date" defaultValue={d(r.sourceDate)} className={inputClass + " mt-1"} /></label>
            <label className="block text-sm">Not<input name="note" defaultValue={r.note ?? ""} className={inputClass + " mt-1"} /></label>
          </div>
        </ActionForm>
      </Card>
      <Card className="p-5">
        <h2 className="mb-3 font-medium">Sürüm geçmişi</h2>
        <ul className="space-y-2 text-sm">
          {history.map((h) => (
            <li key={h.id} className="flex flex-wrap items-center gap-2"><Badge tone={h.isCurrent ? "green" : "neutral"}>v{h.version}</Badge>{h.status} · {h.approvedBy ?? "—"} · {fmtDate(h.createdAt.toISOString())}</li>
          ))}
        </ul>
      </Card>
    </>
  );
}
