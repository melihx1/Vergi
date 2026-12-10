import { ActionForm } from "@/components/admin/action-form";
import { Card, inputClass } from "@/components/ui/primitives";
import { db, hasDb } from "@/server/db";
import { saveForecastAction } from "@/server/admin-actions";
import { getForecastConfig } from "@/server/repo";
import { fmtDate } from "@/lib/utils";

export default async function ForecastAdmin() {
  const current = await getForecastConfig();
  const archive = hasDb() ? await db().forecastConfig.findMany({ where: { archivedAt: { not: null } }, orderBy: { archivedAt: "desc" }, take: 20 }) : [];
  return (
    <>
      <h1 className="text-2xl font-semibold">Tahmin senaryoları</h1>
      <p className="text-sm text-muted-foreground">Düşük / orta / yüksek senaryo oranları, güven düzeyi ve dayanak. Kaydettiğinizde önceki sürüm arşivlenir; resmî rakam açıklandığında ilgili grubu “official” alanıyla işaretleyin.</p>
      <Card className="p-6">
        <ActionForm action={saveForecastAction}>
          <textarea name="config" defaultValue={JSON.stringify(current, null, 2)} rows={24} className={inputClass + " h-auto py-2 font-mono text-xs"} />
          <input name="note" placeholder="Değişiklik notu (ör. TÜİK Kasım enflasyonu açıklandı)" className={inputClass} />
        </ActionForm>
      </Card>
      <Card className="p-5">
        <h2 className="mb-3 font-medium">Arşiv</h2>
        {archive.length === 0 ? <p className="text-sm text-muted-foreground">Arşivlenmiş tahmin yok.</p> : (
          <ul className="space-y-1 text-sm">{archive.map((a) => <li key={a.id}>{a.targetYear} · {fmtDate(a.archivedAt!.toISOString())} · {a.replacedNote}</li>)}</ul>
        )}
      </Card>
    </>
  );
}
