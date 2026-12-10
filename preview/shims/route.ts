/** Önizleme (statik tek dosya) için hash tabanlı yönlendirme yardımcıları. */
export function pathToHash(path: string): string {
  const clean = path.split("?")[0].split("#")[0].replace(/^\/+|\/+$/g, "");
  return clean ? clean.replace(/\//g, "--") : "ana-sayfa";
}
export function hashToPath(hash: string): string {
  const h = hash.replace(/^#/, "");
  if (!h || h === "ana-sayfa") return "/";
  return "/" + h.replace(/--/g, "/");
}
export function currentPath() {
  return hashToPath(window.location.hash);
}
export function navigate(path: string) {
  const h = pathToHash(path);
  if (window.location.hash.replace(/^#/, "") === h) window.scrollTo({ top: 0 });
  else window.location.hash = h;
}
