import Link from "next/link";
import { Card } from "@/components/ui/primitives";
import { db, hasDb } from "@/server/db";

async function counts() {
  if (!hasDb()) return null;
  const [review, scheduled, published, pending, feedback, errors24] = await Promise.all([
    db().article.count({ where: { status: "review" } }), db().article.count({ where: { status: "scheduled" } }), db().article.count({ where: { status: "published" } }),
    db().pendingChange.count({ where: { approval: "pending" } }), db().feedback.count({ where: { resolved: false } }),
    db().errorLog.count({ where: { createdAt: { gte: new Date(Date.now() - 864e5) } } }),
  ]);
  return { review, scheduled, published, pending, feedback, errors24 };
}

export default async function AdminHome() {
  const c = await counts().catch(() => null);
  const items: [string, number | string, string][] = [
    ["İncelemede haber", c?.review ?? "–", "/admin/haberler?durum=review"], ["Zamanlanmış haber", c?.scheduled ?? "–", "/admin/haberler?durum=scheduled"],
    ["Yayındaki haber", c?.published ?? "–", "/admin/haberler"], ["Onay bekleyen veri", c?.pending ?? "–", "/admin/onay"],
    ["Açık geri bildirim", c?.feedback ?? "–", "/admin/geri-bildirim"], ["Son 24 saatte hata", c?.errors24 ?? "–", "/admin/hatalar"],
  ];
  return (
    <>
      <h1 className="text-2xl font-semibold">Özet</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(([l, v, h]) => (
          <Link key={l} href={h}><Card className="p-5 hover:shadow-md"><p className="text-sm text-muted-foreground">{l}</p><p className="mt-1 text-3xl font-semibold tabular-nums">{v}</p></Card></Link>
        ))}
      </div>
    </>
  );
}
