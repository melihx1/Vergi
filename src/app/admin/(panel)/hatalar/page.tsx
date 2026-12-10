import { Card } from "@/components/ui/primitives";
import { db, hasDb } from "@/server/db";

export default async function ErrorsAdmin() {
  const list = hasDb() ? await db().errorLog.findMany({ orderBy: { createdAt: "desc" }, take: 200 }) : [];
  return (
    <>
      <h1 className="text-2xl font-semibold">Hata kayıtları</h1>
      <Card className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-muted-foreground"><tr><th className="p-3">Zaman</th><th className="p-3">Kaynak</th><th className="p-3">Mesaj</th></tr></thead>
          <tbody className="divide-y divide-border">
            {list.length === 0 && <tr><td colSpan={3} className="p-4 text-muted-foreground">Kayıt yok.</td></tr>}
            {list.map((e) => (
              <tr key={e.id}><td className="whitespace-nowrap p-3 font-mono text-xs">{e.createdAt.toISOString().replace("T", " ").slice(0, 19)}</td><td className="p-3 font-mono text-xs">{e.source}</td><td className="p-3">{e.message}</td></tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  );
}
