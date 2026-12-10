import Link from "next/link";
import { ChevronRight, Plus } from "lucide-react";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export function Breadcrumbs({ items }: { items: { href: string; label: string }[] }) {
  const all = [{ href: "/", label: "Ana sayfa" }, ...items];
  return (
    <>
      <nav aria-label="Sayfa yolu" className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
        {all.map((it, i) => (
          <span key={it.href} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="h-3 w-3" />}
            {i < all.length - 1 ? <Link href={it.href} className="hover:text-foreground">{it.label}</Link> : <span className="text-foreground/80">{it.label}</span>}
          </span>
        ))}
      </nav>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: all.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.label, item: `${SITE.url}${it.href === "/" ? "" : it.href}` })),
        }}
      />
    </>
  );
}

export function PageHeader({ eyebrow, title, lead, crumbs, children, className }: { eyebrow?: string; title: string; lead?: React.ReactNode; crumbs?: { href: string; label: string }[]; children?: React.ReactNode; className?: string }) {
  return (
    <section className={cn("border-b bg-gradient-to-b from-muted/60 to-background", className)}>
      <div className="container py-8 sm:py-12">
        {crumbs && <Breadcrumbs items={crumbs} />}
        {eyebrow && <div className="eyebrow mt-5">{eyebrow}</div>}
        <h1 className="mt-2 max-w-4xl text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        {lead && <p className="mt-3 max-w-3xl text-[15.5px] leading-7 text-muted-foreground">{lead}</p>}
        {children}
      </div>
    </section>
  );
}

export function Faq({ items, withSchema = true }: { items: { q: string; a: string }[]; withSchema?: boolean }) {
  if (!items.length) return null;
  return (
    <div className="divide-y rounded-lg border bg-surface">
      {items.map((f) => (
        <details key={f.q} className="group px-5 py-4 [&_summary::-webkit-details-marker]:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-medium">
            {f.q}
            <Plus className="h-4 w-4 shrink-0 text-muted-foreground transition group-open:rotate-45" />
          </summary>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{f.a}</p>
        </details>
      ))}
      {withSchema && (
        <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
      )}
    </div>
  );
}

export function SectionTitle({ eyebrow, title, action, lead }: { eyebrow?: string; title: string; action?: { href: string; label: string }; lead?: string }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <div className="eyebrow mb-2">{eyebrow}</div>}
        <h2 className="h-section">{title}</h2>
        {lead && <p className="mt-2 max-w-2xl text-[15px] text-muted-foreground">{lead}</p>}
      </div>
      {action && (
        <Link href={action.href} className="inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline">
          {action.label} <ChevronRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

export function Prose({ html, className }: { html: string; className?: string }) {
  return <div className={cn("prose-tr", className)} dangerouslySetInnerHTML={{ __html: html }} />;
}
