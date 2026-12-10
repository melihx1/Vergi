import { buttonClass, Card } from "@/components/ui/primitives";
import { db, hasDb } from "@/server/db";
import { resolveFeedbackAction } from "@/server/admin-actions";
import { fmtDate } from "@/lib/utils";

export default async function FeedbackAdmin() {
  const list = hasDb() ? await db().feedback.findMany({ orderBy: [{ resolved: "asc" }, { createdAt: "desc" }], take: 200 }) : [];
  return (
    <>
      <h1 className="text-2xl font-semibold">Kullanıcı geri bildirimleri</h1>
      <Card className="divide-y divide-border">
        {list.length === 0 && <p className="p-5 text-sm text-muted-foreground">Geri bildirim yok.</p>}
        {list.map((f) => (
          <div key={f.id} className={"flex flex-wrap gap-3 p-4 text-sm " + (f.resolved ? "opacity-60" : "")}>
            <div className="min-w-0 flex-1"><p className="font-mono text-xs text-muted-foreground">{f.page} · {fmtDate(f.createdAt.toISOString())}{f.email ? " · " + f.email : ""}</p><p className="mt-1 whitespace-pre-wrap">{f.message}</p></div>
            {!f.resolved && <form action={resolveFeedbackAction}><input type="hidden" name="id" value={f.id} /><button className={buttonClass("outline", "sm")}>Çözüldü</button></form>}
          </div>
        ))}
      </Card>
    </>
  );
}
