import { notFound } from "next/navigation";
import { ActionForm } from "@/components/admin/action-form";
import { Card, inputClass } from "@/components/ui/primitives";
import { db, hasDb } from "@/server/db";
import { saveArticleAction } from "@/server/admin-actions";
import { NEWS_CATEGORIES } from "@/lib/news";

export default async function EditArticle({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const a = id === "yeni" || !hasDb() ? null : await db().article.findUnique({ where: { id } });
  if (id !== "yeni" && !a) notFound();
  const local = (d?: Date | null) => (d ? new Date(d.getTime() + 3 * 3600e3).toISOString().slice(0, 16) : "");
  return (
    <>
      <h1 className="text-2xl font-semibold">{a ? "Haberi düzenle" : "Yeni haber"}</h1>
      <Card className="p-6">
        <ActionForm action={saveArticleAction}>
          <input type="hidden" name="id" value={a?.id ?? ""} />
          <label className="block text-sm">Başlık<input name="title" defaultValue={a?.title} required className={inputClass + " mt-1"} /></label>
          <label className="block text-sm">Özet<textarea name="summary" defaultValue={a?.summary} required rows={2} className={inputClass + " mt-1 h-auto py-2"} /></label>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block text-sm">Kategori
              <select name="category" defaultValue={a?.category} className={inputClass + " mt-1"}>{NEWS_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}</select>
            </label>
            <label className="block text-sm">Durum
              <select name="status" defaultValue={a?.status ?? "draft"} className={inputClass + " mt-1"}>
                <option value="draft">Taslak</option><option value="review">İncelemede</option><option value="scheduled">Zamanlanmış</option><option value="published">Yayında</option><option value="archived">Arşiv</option>
              </select>
            </label>
            <label className="block text-sm">Yayın zamanı (TSİ)<input type="datetime-local" name="publishedAt" defaultValue={local(a?.publishedAt)} className={inputClass + " mt-1"} /></label>
          </div>
          <label className="block text-sm">Gövde (HTML; izinli etiketler: p, h2, h3, ul, ol, li, a, strong, em, table…)<textarea name="bodyHtml" defaultValue={a?.bodyHtml} required rows={16} className={inputClass + " mt-1 h-auto py-2 font-mono text-xs"} /></label>
          <label className="block text-sm">Kaynaklar (JSON)<textarea name="sources" defaultValue={JSON.stringify(a?.sources ?? [], null, 2)} rows={5} className={inputClass + " mt-1 h-auto py-2 font-mono text-xs"} /></label>
          <label className="block text-sm">Etiketler (virgülle)<input name="tags" defaultValue={a?.tags.join(", ")} className={inputClass + " mt-1"} /></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">SEO başlığı<input name="seoTitle" defaultValue={a?.seoTitle ?? ""} className={inputClass + " mt-1"} /></label>
            <label className="block text-sm">SEO açıklaması<input name="seoDescription" defaultValue={a?.seoDescription ?? ""} className={inputClass + " mt-1"} /></label>
          </div>
        </ActionForm>
      </Card>
    </>
  );
}
