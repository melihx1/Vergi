import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { currentAdmin } from "@/server/auth";
import { hasDb } from "@/server/db";
import { logoutAction } from "@/server/admin-actions";
import { Notice } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Yönetim paneli", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const LINKS = [
  ["/admin", "Özet"], ["/admin/haberler", "Haberler"], ["/admin/vergi-verileri", "Vergi verileri"], ["/admin/onay", "Onay bekleyenler"],
  ["/admin/tahminler", "Tahminler"], ["/admin/kaynaklar", "Mevzuat kaynakları"], ["/admin/seo", "SEO"], ["/admin/geri-bildirim", "Geri bildirim"], ["/admin/hatalar", "Hata kayıtları"],
] as const;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await currentAdmin();
  if (!admin) redirect("/admin/giris");
  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 md:grid-cols-[220px_1fr]">
      <aside className="space-y-1 text-sm">
        <p className="mb-3 truncate text-xs text-muted-foreground">{admin}</p>
        {LINKS.map(([href, label]) => (
          <Link key={href} href={href} className="block rounded-md px-3 py-2 hover:bg-muted">{label}</Link>
        ))}
        <form action={logoutAction}><button className="mt-4 px-3 py-2 text-left text-muted-foreground hover:text-foreground">Çıkış yap</button></form>
      </aside>
      <section className="min-w-0 space-y-6">
        {!hasDb() && <Notice tone="warn" title="Veritabanı bağlı değil">DATABASE_URL tanımlı olmadığından panel salt-okunur değildir ama kayıt yapılamaz; site depodaki tohum verileriyle çalışıyor.</Notice>}
        {children}
      </section>
    </div>
  );
}
