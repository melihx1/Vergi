import { LegalView } from "@/components/views/pages";
import { buildMeta } from "@/lib/seo/meta";
export const metadata = buildMeta({ title: "Yasal Uyarı", description: "Hesaplama sonuçları ve içeriklere ilişkin yasal bilgilendirme.", path: "/yasal-uyari" });
export default function Page() { return <LegalView />; }
