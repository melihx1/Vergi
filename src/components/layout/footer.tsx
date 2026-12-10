import Link from "next/link";
import { Logo } from "./logo";
import { CALCULATORS } from "@/lib/registry";
import { GUIDES } from "@/data/content/guides";
import { SITE } from "@/lib/site";
import { VisitorCounter } from "../visitor-counter";

const LEGAL = [
  ["/hakkimizda", "Hakkımızda"],
  ["/iletisim", "İletişim"],
  ["/gizlilik-politikasi", "Gizlilik Politikası"],
  ["/kvkk", "KVKK"],
  ["/cerez-politikasi", "Çerez Politikası"],
  ["/yasal-uyari", "Yasal Uyarı"],
];

export function Footer() {
  return (
    <footer className="mt-24 bg-navy-950 text-white/70">
      <div className="container grid gap-10 py-14 md:grid-cols-12">
        <div className="md:col-span-4">
          <Logo inverted />
          <p className="mt-4 max-w-sm text-sm leading-6">
            Türkiye'de vergileri anlaşılır kılmak için hesaplama araçları, güncel oranlar, tahminler ve ekonomi haberleri. Kaynaklarımız Gelir İdaresi Başkanlığı, Resmî Gazete, TÜİK ve TCMB'dir.
          </p>
          <p className="mt-6 rounded-md border border-white/10 bg-white/5 p-3 text-xs leading-5 text-white/60">
            Sonuçlar bilgilendirme amaçlıdır; resmî vergi tahakkuku veya mali müşavirlik hizmeti yerine geçmez.
          </p>
        </div>
        <div className="md:col-span-3">
          <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-white">Popüler araçlar</div>
          <ul className="space-y-2 text-sm">
            {CALCULATORS.slice(0, 8).map((c) => (
              <li key={c.slug}><Link className="hover:text-white" href={`/${c.slug}`}>{c.name}</Link></li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-3">
          <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-white">Vergi rehberi</div>
          <ul className="space-y-2 text-sm">
            {GUIDES.slice(0, 8).map((g) => (
              <li key={g.slug}><Link className="hover:text-white" href={`/vergi-rehberi/${g.slug}`}>{g.title}</Link></li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-2">
          <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-white">Platform</div>
          <ul className="space-y-2 text-sm">
            <li><Link className="hover:text-white" href="/guncel-vergi-oranlari">Vergi oranları</Link></li>
            <li><Link className="hover:text-white" href="/2027-vergi-artislari">2027 tahminleri</Link></li>
            <li><Link className="hover:text-white" href="/vergi-karsilastirma">Karşılaştırma</Link></li>
            <li><Link className="hover:text-white" href="/ekonomi-haberleri">Ekonomi haberleri</Link></li>
            <li><Link className="hover:text-white" href="/vergi-takvimi-2027">Vergi takvimi</Link></li>
            <li><Link className="hover:text-white" href="/hesaplama-gecmisi">Hesaplama geçmişim</Link></li>
            <li><Link className="hover:text-white" href="/yasal-uyari">Yasal uyarı</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container py-5">
          <nav aria-label="Yasal" className="flex flex-wrap gap-x-5 gap-y-2 text-xs">
            {LEGAL.map(([href, label]) => (
              <Link key={href} href={href} className="text-white/60 hover:text-white">{label}</Link>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
            <span>© {new Date().getFullYear()} {SITE.name}. Tüm hakları saklıdır.</span>
            <VisitorCounter />
          </div>
        </div>
      </div>
    </footer>
  );
}
