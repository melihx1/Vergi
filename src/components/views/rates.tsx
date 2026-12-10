import Link from "next/link";
import type { RateWidget } from "@/data/content/guides";
import { FORECAST } from "@/lib/forecast";
import type { YearParams } from "@/lib/types";
import { fmtPermille, fmtTL, fmtTL0, pc } from "@/lib/utils";
import { AGE_COLUMNS } from "@/lib/calc";
import { SourceLine, StatusBadge } from "../ui/primitives";
import type { ParamsMap } from "../calculators/shared";

function T({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="overflow-x-auto rounded-md border">
      <table className="w-full min-w-[420px] text-sm tnum">
        <thead className="bg-muted/60 text-xs text-muted-foreground"><tr>{head.map((h, i) => <th key={i} className={`px-3 py-2 font-medium ${i ? "text-right" : "text-left"}`}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i} className="border-t">{r.map((c, j) => <td key={j} className={`px-3 py-2 ${j ? "text-right" : ""}`}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

function bracketRows(br: { upTo: number | null; rate: number }[]) {
  let lo = 0;
  return br.map((b) => {
    const row = [`${fmtTL0(lo)} – ${b.upTo ? fmtTL0(b.upTo) : "üzeri"}`, `%${pc(b.rate)}`];
    lo = b.upTo ?? lo;
    return row;
  });
}

export function RateWidgetView({ kind, params }: { kind: RateWidget; params: ParamsMap }) {
  const years = Object.keys(params).map(Number).sort((a, b) => b - a);
  const p = params[FORECAST.baseYear];
  switch (kind) {
    case "gelir":
      return (
        <div className="space-y-6">
          {years.map((y) => (
            <div key={y}>
              <div className="mb-2 flex items-center gap-2"><h3 className="font-semibold">{y} gelir vergisi tarifesi</h3><StatusBadge status={params[y].incomeTax.status} /></div>
              <div className="grid gap-4 md:grid-cols-2">
                <div><div className="mb-1 text-xs text-muted-foreground">Ücret gelirleri</div><T head={["Matrah dilimi", "Oran"]} rows={bracketRows(params[y].incomeTax.value.wage)} /></div>
                <div><div className="mb-1 text-xs text-muted-foreground">Ücret dışı gelirler</div><T head={["Matrah dilimi", "Oran"]} rows={bracketRows(params[y].incomeTax.value.nonWage)} /></div>
              </div>
              <SourceLine className="mt-2" source={params[y].incomeTax.source} />
            </div>
          ))}
        </div>
      );
    case "kurumlar":
      return <T head={["Yıl", "Genel oran", "Finans sektörü", "Asgari KV"]} rows={years.map((y) => [y, `%${pc(params[y].corporate.value.standard)}`, `%${pc(params[y].corporate.value.financial)}`, params[y].corporate.value.minimumRate ? `%${pc(params[y].corporate.value.minimumRate!)}` : "—"])} />;
    case "kdv":
      return <T head={["Yıl", "Oranlar", "Genel oran"]} rows={years.map((y) => [y, params[y].vat.value.rates.map((r) => `%${pc(r)}`).join(", "), `%${pc(params[y].vat.value.general)}`])} />;
    case "emlak":
      return <T head={["Taşınmaz", "Diğer belediyeler", "Büyükşehir"]} rows={(["konut", "isyeri", "arsa", "arazi"] as const).map((k) => [{ konut: "Konut", isyeri: "İşyeri", arsa: "Arsa", arazi: "Arazi" }[k], fmtPermille(p.property.value.rates[k].normal), fmtPermille(p.property.value.rates[k].metropolitan)])} />;
    case "damga":
      return <T head={["Kâğıt", "Oran"]} rows={[["Belirli parayı içeren sözleşmeler", fmtPermille(p.stamp.value.contractRate)], ["Kira sözleşmeleri", fmtPermille(p.stamp.value.leaseRate)], ["Maaş bordroları", fmtPermille(p.stamp.value.payrollRate)]]} />;
    case "veraset": {
      const v = p.inheritance.value;
      let lo = 0;
      return (
        <div className="space-y-3">
          <div className="flex items-center gap-2"><h3 className="font-semibold">{p.year} tarifesi</h3><StatusBadge status={p.inheritance.status} /></div>
          <T head={["Matrah dilimi", "Veraset", "İvazsız"]} rows={v.brackets.map((b) => { const r = [`${fmtTL0(lo)} – ${b.upTo ? fmtTL0(b.upTo) : "üzeri"}`, `%${pc(b.inheritanceRate)}`, `%${pc(b.giftRate)}`]; lo = b.upTo ?? lo; return r; })} />
          <T head={["İstisna", "Tutar"]} rows={[["Altsoy ve eşe (her birine)", fmtTL(v.exemptionDescendantSpouse)], ["Altsoy yoksa eşe", fmtTL(v.exemptionSpouseNoChild)], ["İvazsız intikaller", fmtTL(v.exemptionGift)]]} />
          <SourceLine source={p.inheritance.source} note={p.inheritance.note} />
        </div>
      );
    }
    case "oiv":
      return <T head={["Yıl", "Genel ÖİV oranı", "Durum"]} rows={years.map((y) => [y, `%${pc(params[y].oiv.value.rate)}`, <StatusBadge key={y} status={params[y].oiv.status} />])} />;
    case "otv":
      return <p className="text-sm text-muted-foreground">ÖTV listeleri ürün bazında çok sayıda oran ve maktu tutar içerdiğinden veri setine aşamalı olarak eklenmektedir. Oran bazlı hesaplama için <Link className="text-accent underline" href="/otv-hesaplama-2027">ÖTV hesaplama</Link> aracını kullanabilirsiniz.</p>;
    case "harc":
      return (
        <T
          head={["Harç", ...years.map(String)]}
          rows={[
            ...p.passport.value.map((x, i) => [`Pasaport (${x.label})`, ...years.map((y) => (params[y].passport.value[i] ? fmtTL(params[y].passport.value[i].amount) : "—"))]),
            ...p.license.value.map((x, i) => [`Sürücü belgesi (${x.label})`, ...years.map((y) => (params[y].license.value[i] ? fmtTL(params[y].license.value[i].amount) : "—"))]),
            ["IMEI kayıt harcı", ...years.map((y) => fmtTL(params[y].imei.value))],
            ["Yurt dışı çıkış harcı", ...years.map((y) => fmtTL(params[y].exitFee.value))],
          ]}
        />
      );
    case "mtv": {
      const rows = p.mtv.cars.map((r) => [r.label, ...(r.bands[0].amounts ? r.bands[0].amounts.map((a) => fmtTL0(a)) : AGE_COLUMNS.map(() => "—"))]);
      return (
        <div className="space-y-2">
          <div className="flex items-center gap-2"><h3 className="font-semibold">{p.year} otomobil MTV (en düşük değer dilimi / 2018 öncesi)</h3><StatusBadge status={p.mtv.status} /></div>
          <T head={["Silindir hacmi", ...AGE_COLUMNS]} rows={rows} />
          <SourceLine source={p.mtv.source} note={p.mtv.note} />
        </div>
      );
    }
  }
}

export function RatesOverview({ params }: { params: ParamsMap }) {
  const p: YearParams = params[FORECAST.baseYear];
  const blocks: { id: string; title: string; kind: RateWidget; href: string }[] = [
    { id: "gelir", title: "Gelir vergisi", kind: "gelir", href: "/vergi-rehberi/gelir-vergisi" },
    { id: "kdv", title: "Katma değer vergisi", kind: "kdv", href: "/vergi-rehberi/katma-deger-vergisi" },
    { id: "kurumlar", title: "Kurumlar vergisi", kind: "kurumlar", href: "/vergi-rehberi/kurumlar-vergisi" },
    { id: "mtv", title: "Motorlu taşıtlar vergisi", kind: "mtv", href: "/vergi-rehberi/motorlu-tasitlar-vergisi" },
    { id: "emlak", title: "Emlak vergisi", kind: "emlak", href: "/vergi-rehberi/emlak-vergisi" },
    { id: "harc", title: "Harçlar", kind: "harc", href: "/vergi-rehberi/harclar" },
    { id: "damga", title: "Damga vergisi", kind: "damga", href: "/vergi-rehberi/damga-vergisi" },
    { id: "veraset", title: "Veraset ve intikal vergisi", kind: "veraset", href: "/vergi-rehberi/veraset-ve-intikal-vergisi" },
    { id: "oiv", title: "Özel iletişim vergisi", kind: "oiv", href: "/vergi-rehberi/ozel-iletisim-vergisi" },
  ];
  return (
    <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
      <nav aria-label="Vergi türleri" className="hidden lg:block">
        <ul className="sticky top-24 space-y-1 text-sm">
          {blocks.map((b) => <li key={b.id}><a data-anchor href={`#${b.id}`} className="block rounded-md px-3 py-1.5 text-muted-foreground hover:bg-muted hover:text-foreground">{b.title}</a></li>)}
        </ul>
      </nav>
      <div className="space-y-6">
        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground"><span className="flex items-center gap-1.5"><StatusBadge status="kesin" /> mevzuata dayanan</span><span className="flex items-center gap-1.5"><StatusBadge status="dogrulama-bekliyor" /> resmî metinle karşılaştırma bekliyor</span><span>Yürürlükteki yıl: {p.year}</span></div>
        {blocks.map((b) => (
          <section key={b.id} id={b.id} className="card scroll-mt-24 p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-lg font-semibold">{b.title}</h2><Link href={b.href} className="text-sm font-medium text-accent hover:underline">Rehber →</Link></div>
            <RateWidgetView kind={b.kind} params={params} />
          </section>
        ))}
      </div>
    </div>
  );
}
