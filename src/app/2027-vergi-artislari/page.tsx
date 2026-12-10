import { PageHeader } from "@/components/views/common";
import { ForecastView } from "@/components/views/forecast";
import { buildMeta } from "@/lib/seo/meta";
import { getParamsMap } from "@/server/repo";
export const revalidate = 600;
export const metadata = buildMeta({ title: "2027 Vergi ve Harç Artışları – MTV, Pasaport, Ehliyet Tahminleri", description: "2027 yeniden değerleme oranı %27,83. MTV, pasaport, ehliyet, IMEI kayıt harcı ve gelir vergisi dilimleri için düşük, orta ve yüksek senaryolu tahminler.", path: "/2027-vergi-artislari" });
export default async function Page() {
  return (<><PageHeader eyebrow="Tahmin merkezi" title="2027 vergi ve harç artışları" lead="Yeniden değerleme oranı %27,83 olarak ilan edildi. MTV, pasaport, ehliyet, IMEI harcı ve gelir vergisi dilimleri için üç senaryolu tahminler. Tahminler kesinleşmiş tutar değildir." crumbs={[{ href: "/2027-vergi-artislari", label: "2027 tahminleri" }]} /><div className="container py-10"><ForecastView params={await getParamsMap()} /></div></>);
}
