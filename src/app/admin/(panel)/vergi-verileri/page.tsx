import Link from "next/link";
import { Badge, buttonClass, Card, inputClass, StatusBadge } from "@/components/ui/primitives";
import { db, hasDb } from "@/server/db";
import { createTaxRecordAction } from "@/server/admin-actions";
import { fmtDate } from "@/lib/utils";
import type { DataStatus } from "@/lib/types";

export default async function TaxDataAdmin({ searchParams }: { searchParams: Promise<{ yil?: string }> }) {
  const year = Number((await searchParams).yil) || 2026;
  const rows = hasDb() ? await db().taxRecord.findMany({ where: { year, isCurrent: true }, orderBy: { key: "asc" }, include: { category: true } }) : [];
  const cats = hasDb() ? await db().taxCategory.findMany({ orderBy: { name: "asc" } }) : [];
  return (
    <>
      <h1 className="text-2xl font-semibold">Vergi verileri</h1>
      <p className="text-sm text-muted-foreground">Her düzenleme yeni bir sürüm oluşturur; eski sürümler silinmez. “Kesin” durumu yalnızca resmî kaynak (Resmî Gazete, GİB, mevzuat.gov.tr) girildiğinde seçilmelidir.</p>
      <div className="flex flex-wrap gap-2">
        {[2024, 2025, 2026, 2027].map((y) => <Link key={y} href={`/admin/vergi-verileri?yil=${y}`} className={buttonClass(y === year ? "primary" : "outline", "sm")}>{y}</Link>)}
      </div>
      <Card className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-muted-foreground"><tr><th className="p-3">Kalem</th><th className="p-3">Kategori</th><th className="p-3">Durum</th><th className="p-3">Sürüm</th><th className="p-3">Kaynak</th><th className="p-3">Son doğrulama</th></tr></thead>
          <tbody className="divide-y divide-border">
            {rows.length === 0 && <tr><td colSpan={6} className="p-4 text-muted-foreground">Bu yıl için kayıt yok. Tohum verisini yüklemek için <code>npm run db:seed</code> çalıştırın.</td></tr>}
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="p-3"><Link href={`/admin/vergi-verileri/${r.id}`} className="font-medium hover:underline">{r.name}</Link><div className="font-mono text-xs text-muted-foreground">{r.key}</div></td>
                <td className="p-3">{r.category?.name ?? "—"}</td>
                <td className="p-3"><StatusBadge status={r.status.replace("_", "-") as DataStatus} /></td>
                <td className="p-3"><Badge>v{r.version}</Badge></td>
                <td className="p-3 max-w-[16rem] truncate">{r.sourceUrl ? <a href={r.sourceUrl} target="_blank" rel="noreferrer" className="underline">{r.sourceTitle ?? r.sourceUrl}</a> : "—"}</td>
                <td className="p-3">{r.lastVerifiedAt ? fmtDate(r.lastVerifiedAt.toISOString()) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <Card className="p-5">
        <h2 className="mb-3 font-medium">Yeni kalem ekle</h2>
        <form action={createTaxRecordAction} className="grid gap-3 sm:grid-cols-4">
          <input name="key" placeholder="anahtar (ör. passport)" required className={inputClass} />
          <input name="name" placeholder="Görünen ad" className={inputClass} />
          <select name="categoryId" className={inputClass}><option value="">Kategori yok</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          <input type="hidden" name="year" value={year} />
          <button className={buttonClass("outline")}>{year} için ekle</button>
        </form>
      </Card>
    </>
  );
}
