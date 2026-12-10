import Link from "next/link";
import { Badge, buttonClass, Card } from "@/components/ui/primitives";
import { db, hasDb } from "@/server/db";
import { deleteArticleAction, setArticleStatusAction } from "@/server/admin-actions";
import { fmtDate } from "@/lib/utils";

const LABEL: Record<string, string> = { draft: "Taslak", review: "İncelemede", scheduled: "Zamanlanmış", published: "Yayında", archived: "Arşiv" };

export default async function NewsAdmin({ searchParams }: { searchParams: Promise<{ durum?: string }> }) {
  const { durum } = await searchParams;
  const list = hasDb()
    ? await db().article.findMany({ where: durum ? { status: durum as never } : {}, orderBy: { createdAt: "desc" }, take: 100 })
    : [];
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Haberler</h1>
        <Link href="/admin/haberler/yeni" className={buttonClass("primary")}>Yeni haber</Link>
      </div>
      <div className="flex flex-wrap gap-2 text-sm">
        <Link href="/admin/haberler" className={buttonClass(durum ? "outline" : "primary", "sm")}>Tümü</Link>
        {Object.entries(LABEL).map(([k, v]) => <Link key={k} href={`/admin/haberler?durum=${k}`} className={buttonClass(durum === k ? "primary" : "outline", "sm")}>{v}</Link>)}
      </div>
      <Card className="divide-y divide-border">
        {list.length === 0 && <p className="p-5 text-sm text-muted-foreground">Kayıt yok.</p>}
        {list.map((a) => (
          <div key={a.id} className="flex flex-wrap items-center gap-3 p-4">
            <div className="min-w-0 flex-1">
              <Link href={`/admin/haberler/${a.id}`} className="font-medium hover:underline">{a.title}</Link>
              <p className="text-xs text-muted-foreground">{a.category} · {a.origin === "scheduled-task" ? "Zamanlanmış görev" : "Elle"} · {a.publishedAt ? fmtDate(a.publishedAt.toISOString()) : "—"}</p>
            </div>
            <Badge tone={a.status === "published" ? "green" : a.status === "review" ? "amber" : "neutral"}>{LABEL[a.status]}</Badge>
            {a.status !== "published" && <form action={setArticleStatusAction}><input type="hidden" name="id" value={a.id} /><input type="hidden" name="status" value="published" /><button className={buttonClass("outline", "sm")}>Yayımla</button></form>}
            {a.status === "published" && <form action={setArticleStatusAction}><input type="hidden" name="id" value={a.id} /><input type="hidden" name="status" value="archived" /><button className={buttonClass("outline", "sm")}>Arşivle</button></form>}
            <form action={deleteArticleAction}><input type="hidden" name="id" value={a.id} /><button className={buttonClass("ghost", "sm") + " text-red-600"}>Sil</button></form>
          </div>
        ))}
      </Card>
    </>
  );
}
