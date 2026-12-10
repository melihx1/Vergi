/**
 * Dışarıdan gelen haber HTML'i için izin listeli temizleyici.
 * Yalnızca temel metin etiketlerine ve https/kök göreli bağlantılara izin verilir.
 */
const ALLOWED = new Set(["p", "h2", "h3", "ul", "ol", "li", "strong", "em", "a", "blockquote", "br", "table", "thead", "tbody", "tr", "th", "td"]);
export function sanitizeHtml(html: string): string {
  let out = html.replace(/<!--[\s\S]*?-->/g, "");
  out = out.replace(/<(script|style|iframe|object|embed|svg|math|form)[\s\S]*?<\/\1>/gi, "");
  out = out.replace(/<\/?([a-zA-Z0-9]+)([^>]*)>/g, (m, tag: string, attrs: string) => {
    const t = tag.toLowerCase();
    if (!ALLOWED.has(t)) return "";
    if (m.startsWith("</")) return `</${t}>`;
    if (t === "a") {
      const href = /href\s*=\s*"([^"]*)"/i.exec(attrs)?.[1] ?? "";
      if (/^https:\/\//i.test(href)) return `<a href="${href.replace(/"/g, "")}" target="_blank" rel="noopener noreferrer nofollow">`;
      if (/^\/[a-z0-9\-\/]*$/i.test(href)) return `<a href="${href}">`;
      return "<a>";
    }
    return `<${t}>`;
  });
  return out;
}
