import { LegalDocView } from "@/components/views/pages";
import { buildMeta } from "@/lib/seo/meta";
import { LEGAL_DOCS } from "@/data/legal";
const d = LEGAL_DOCS.hakkimizda;
export const metadata = buildMeta({ title: d.metaTitle, description: d.metaDescription, path: d.path });
export default function Page() { return <LegalDocView title={d.title} path={d.path} crumbLabel={d.crumbLabel} html={d.html} />; }
