import { HomeView } from "@/components/views/home";
import { buildMeta } from "@/lib/seo/meta";
import { SITE } from "@/lib/site";
import { getParamsMap, getPublishedNews, getSeoOverride } from "@/server/repo";

export const revalidate = 600;
export async function generateMetadata() {
  return buildMeta({ title: `${SITE.name} – Vergi Hesaplama ve Ekonomi Platformu`, description: SITE.description, path: "/", override: await getSeoOverride("/") });
}
export default async function Page() {
  const [params, news] = await Promise.all([getParamsMap(), getPublishedNews()]);
  return <HomeView params={params} news={news} />;
}
