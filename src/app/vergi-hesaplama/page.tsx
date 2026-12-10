import { CalculatorsHubView } from "@/components/views/pages";
import { buildMeta } from "@/lib/seo/meta";
export const metadata = buildMeta({ title: "Vergi Hesaplama Araçları 2026", description: "Maaş, gelir vergisi, MTV, KDV, emlak vergisi, kira, tapu, pasaport ve ehliyet harcı dahil 19 ücretsiz vergi hesaplama aracı.", path: "/vergi-hesaplama" });
export default function Page() { return <CalculatorsHubView />; }
