import { buttonClass, Card } from "@/components/ui/primitives";
import { db, hasDb } from "@/server/db";
import { reviewChangeAction } from "@/server/admin-actions";
import { fmtDate } from "@/lib/utils";

export default async function Approvals() {
  const list = hasDb() ? await db().pendingChange.findMany({ where: { approval: "pending" }, orderBy: { createdAt: "asc" } }) : [];
  return (
    <>
      <h1 className="text-2xl font-semibold">Onay bekleyen veri değişiklikleri</h1>
      <p className="text-sm text-muted-foreground">Zamanlanmış görevler veya API ile gelen öneriler burada bekler; onaylanmadan sitede kullanılmaz.</p>
      {list.length === 0 && <Card className="p-5 text-sm text-muted-foreground">Bekleyen değişiklik yok.</Card>}
      {list.map((c) => (
        <Card key={c.id} className="space-y-3 p-5">
          <div className="flex flex-wrap justify-between gap-2 text-sm"><strong className="font-mono">{c.key} · {c.year}</strong><span className="text-muted-foreground">{c.submittedBy} · {fmtDate(c.createdAt.toISOString())}</span></div>
          {c.reason && <p className="text-sm">{c.reason}</p>}
          {c.sourceUrl && <a href={c.sourceUrl} target="_blank" rel="noreferrer" className="text-sm underline">{c.sourceTitle ?? c.sourceUrl}</a>}
          <pre className="max-h-72 overflow-auto rounded-md bg-muted p-3 text-xs">{JSON.stringify(c.proposed, null, 2)}</pre>
          <form action={reviewChangeAction} className="flex gap-2">
            <input type="hidden" name="id" value={c.id} />
            <button name="decision" value="approve" className={buttonClass("primary", "sm")}>Onayla (yeni sürüm)</button>
            <button name="decision" value="reject" className={buttonClass("outline", "sm")}>Reddet</button>
          </form>
        </Card>
      ))}
    </>
  );
}
