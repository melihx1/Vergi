import type { Metadata } from "next";
import { SITE } from "../site";

export function buildMeta({ title, description, path, type = "website", publishedTime, override }: {
  title: string; description: string; path: string; type?: "website" | "article"; publishedTime?: string; override?: { title?: string | null; description?: string | null } | null;
}): Metadata {
  const t = override?.title || title;
  const d = override?.description || description;
  const url = `${SITE.url}${path === "/" ? "" : path}`;
  return {
    title: t,
    description: d,
    alternates: { canonical: url },
    openGraph: { title: t, description: d, url, siteName: SITE.name, locale: SITE.locale, type, ...(publishedTime ? { publishedTime } : {}) },
    twitter: { card: "summary_large_image", title: t, description: d },
  };
}
