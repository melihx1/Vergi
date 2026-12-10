import { PageHeader } from "@/components/views/common";
import { RatesOverview } from "@/components/views/rates";
import { buildMeta } from "@/lib/seo/meta";
import { getParamsMap } from "@/server/repo";
export const revalidate = 600;
export const metadata = buildMeta({ title: "Güncel Vergi Oranları 2026 – Gelir Vergisi Dilimleri, KDV, MTV, Harçlar", description: "2026 gelir vergisi dilimleri, KDV oranları, kurumlar vergisi, MTV tarifesi, emlak vergisi, damga vergisi ve harç tutarları; geçmiş yıllar ve kaynaklarıyla.", path: "/guncel-vergi-oranlari" });
export default async function Page() {
  return (<><PageHeader eyebrow="2026 yürürlükteki" title="Güncel vergi oranları ve tutarları" lead="Gelir vergisi dilimleri, KDV, kurumlar vergisi, MTV, emlak vergisi, harçlar ve damga vergisi. Her tutarın dayanağı ve doğrulama durumu yanında gösterilir." crumbs={[{ href: "/guncel-vergi-oranlari", label: "Vergi oranları" }]} /><div className="container py-10"><RatesOverview params={await getParamsMap()} /></div></>);
}
