import Link from "next/link";
import type { NewsArticle } from "@/lib/news";
import { fmtDate } from "@/lib/utils";

export function NewsCard({ a, featured }: { a: NewsArticle; featured?: boolean }) {
  return (
    <Link href={`/haberler/${a.slug}`} className={`card group flex flex-col overflow-hidden transition hover:shadow-lift ${featured ? "md:col-span-2" : ""}`}>
      <div className={`relative overflow-hidden bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 ${featured ? "h-40" : "h-28"}`}>
        <div className="grid-bg absolute inset-0 opacity-[.15]" />
        <div className="absolute bottom-3 left-4 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">{a.category}</div>
        <svg className="absolute -right-4 bottom-0 h-24 w-48 text-emerald-400/60" viewBox="0 0 200 80" fill="none" aria-hidden>
          <path d="M0 70 C30 60 45 66 70 48 S110 40 130 28 S170 18 200 6" stroke="currentColor" strokeWidth="2" />
        </svg>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="text-xs text-muted-foreground">{fmtDate(a.publishedAt)}</div>
        <h3 className={`mt-1.5 font-semibold leading-snug tracking-tight group-hover:text-accent ${featured ? "text-xl" : "text-[15px]"}`}>{a.title}</h3>
        <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">{a.summary}</p>
      </div>
    </Link>
  );
}
