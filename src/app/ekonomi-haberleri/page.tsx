import { NewsListView } from "@/components/views/pages";
import { buildMeta } from "@/lib/seo/meta";
import { getPublishedNews } from "@/server/repo";
export const revalidate = 300;
export const metadata = buildMeta({ title: "Ekonomi Haberleri – Vergi, Enflasyon, Asgari Ücret", description: "Türkiye ekonomisi, vergi düzenlemeleri, enflasyon, Merkez Bankası ve asgari ücret gelişmeleri; kaynaklarıyla birlikte.", path: "/ekonomi-haberleri" });
export default async function Page() { return <NewsListView news={await getPublishedNews()} />; }
