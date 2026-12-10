import { CalendarView } from "@/components/views/pages";
import { buildMeta } from "@/lib/seo/meta";
export const metadata = buildMeta({ title: "2027 Vergi Takvimi – Beyan ve Ödeme Tarihleri", description: "Gelir vergisi, KDV, MTV, emlak vergisi, kurumlar vergisi ve geçici vergi beyan ve ödeme tarihleri.", path: "/vergi-takvimi-2027" });
export default function Page() { return <CalendarView />; }
