import Link from "next/link";
import { SITE } from "@/lib/site";

export function Logo({ inverted }: { inverted?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label={`${SITE.name} ana sayfa`}>
      <span className="relative grid h-8 w-8 place-items-center rounded-[9px] bg-gradient-to-br from-navy-800 to-navy-950 shadow-sm ring-1 ring-white/10">
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" aria-hidden>
          <path d="M12 3v18M5 7h14" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M5 7l-2.5 6a2.5 2.5 0 005 0L5 7zM19 7l-2.5 6a2.5 2.5 0 005 0L19 7z" stroke="#34d399" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M8.5 21h7" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </span>
      <span className="leading-none">
        <span className={`block text-[17px] font-semibold tracking-tight ${inverted ? "text-white" : ""}`}>{SITE.name}</span>
        <span className={`block text-[10.5px] font-medium tracking-wide ${inverted ? "text-white/55" : "text-muted-foreground"}`}>{SITE.tagline}</span>
      </span>
    </Link>
  );
}
