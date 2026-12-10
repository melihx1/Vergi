import { buttonClass, Card, inputClass } from "@/components/ui/primitives";
import { db, hasDb } from "@/server/db";
import { addSourceAction, deleteSourceAction } from "@/server/admin-actions";
import { fmtDate } from "@/lib/utils";

export default async function Sources() {
  const list = hasDb() ? await db().legislationSource.findMany({ orderBy: { createdAt: "desc" } }) : [];
  return (
    <>
      <h1 className="text-2xl font-semibold">Mevzuat kaynakları</h1>
      <Card className="p-5">
        <form action={addSourceAction} className="grid gap-3 sm:grid-cols-2">
          <input name="title" required placeholder="Başlık (ör. VUK Genel Tebliği Sıra No 599)" className={inputClass} />
          <input name="url" type="url" required placeholder="https://…" className={inputClass} />
          <input name="institution" required placeholder="Kurum (GİB, Resmî Gazete…)" className={inputClass} />
          <input name="publishedAt" type="date" className={inputClass} />
          <input name="notes" placeholder="Not" className={inputClass + " sm:col-span-2"} />
          <button className={buttonClass("primary") + " sm:w-fit"}>Ekle</button>
        </form>
      </Card>
      <Card className="divide-y divide-border">
        {list.length === 0 && <p className="p-5 text-sm text-muted-foreground">Kayıt yok.</p>}
        {list.map((s) => (
          <div key={s.id} className="flex flex-wrap items-center gap-3 p-4 text-sm">
            <div className="min-w-0 flex-1"><a href={s.url} target="_blank" rel="noreferrer" className="font-medium underline">{s.title}</a><p className="text-xs text-muted-foreground">{s.institution}{s.publishedAt ? " · " + fmtDate(s.publishedAt.toISOString()) : ""}{s.notes ? " · " + s.notes : ""}</p></div>
            <form action={deleteSourceAction}><input type="hidden" name="id" value={s.id} /><button className={buttonClass("ghost", "sm") + " text-red-600"}>Sil</button></form>
          </div>
        ))}
      </Card>
    </>
  );
}
