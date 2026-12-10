import { buttonClass, Card, inputClass } from "@/components/ui/primitives";
import { db, hasDb } from "@/server/db";
import { saveSeoAction } from "@/server/admin-actions";

export default async function SeoAdmin() {
  const list = hasDb() ? await db().seoOverride.findMany({ orderBy: { path: "asc" } }) : [];
  return (
    <>
      <h1 className="text-2xl font-semibold">SEO ayarları</h1>
      <p className="text-sm text-muted-foreground">Bir sayfanın varsayılan başlık ve açıklamasını yol bazında geçersiz kılar (ör. <code>/maas-hesaplama</code>).</p>
      {[...list.map((s) => ({ ...s, id: s.path })), { id: "yeni", path: "", title: "", description: "" }].map((s) => (
        <Card key={s.id} className="p-5">
          <form action={saveSeoAction} className="grid gap-3">
            <input name="path" defaultValue={s.path} required placeholder="/sayfa-yolu" readOnly={s.id !== "yeni"} className={inputClass + " font-mono"} />
            <input name="title" defaultValue={s.title ?? ""} placeholder="Başlık (50–60 karakter)" maxLength={70} className={inputClass} />
            <textarea name="description" defaultValue={s.description ?? ""} placeholder="Açıklama (140–160 karakter)" maxLength={180} rows={2} className={inputClass + " h-auto py-2"} />
            <button className={buttonClass(s.id === "yeni" ? "primary" : "outline", "sm") + " w-fit"}>{s.id === "yeni" ? "Ekle" : "Güncelle"}</button>
          </form>
        </Card>
      ))}
    </>
  );
}
