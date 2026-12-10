import { PageHeader } from "@/components/views/common";
import { CompareView } from "@/components/views/forecast";
import { buildMeta } from "@/lib/seo/meta";
import { getParamsMap } from "@/server/repo";
export const revalidate = 600;
export const metadata = buildMeta({ title: "Yıllara Göre Vergi Karşılaştırma 2024–2027", description: "Pasaport, ehliyet, MTV, IMEI harcı, asgari ücret ve gelir vergisi dilimlerinin 2024, 2025, 2026 ve 2027 tutarlarını karşılaştırın.", path: "/vergi-karsilastirma" });
export default async function Page() {
  return (<><PageHeader title="Yıllara göre vergi karşılaştırma" lead="2024, 2025, 2026 ve 2027 (tahmin) tutarlarını yan yana görün." crumbs={[{ href: "/vergi-karsilastirma", label: "Karşılaştırma" }]} /><div className="container py-10"><CompareView params={await getParamsMap()} /></div></>);
}
