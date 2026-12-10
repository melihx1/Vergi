/**
 * Statik önizleme derlemesi: tüm sayfaları hash yönlendirmeli tek bir HTML dosyasına paketler.
 * Üretim sitesi Next.js ile SSR çalışır; bu çıktı yalnızca tasarım ve hesaplama önizlemesi içindir.
 */
import { build } from "esbuild";
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(__dirname, "..");
const out = path.join(root, "dist-preview");
fs.mkdirSync(out, { recursive: true });
execSync("node scripts/news-index.mjs", { cwd: root, stdio: "inherit" });
execSync(`npx tailwindcss -c tailwind.config.ts -i src/app/globals.css -o ${out}/app.css --minify`, { cwd: root, stdio: "inherit" });

(async () => {
  const r = await build({
    entryPoints: [path.join(root, "preview/main.tsx")],
    bundle: true, minify: true, format: "iife", target: "es2019", write: false, jsx: "automatic",
    alias: {
      "next/link": path.join(root, "preview/shims/next-link.tsx"),
      "next/navigation": path.join(root, "preview/shims/next-navigation.ts"),
      "@": path.join(root, "src"),
    },
    define: {
      "process.env.NODE_ENV": '"production"',
      "process.env.NEXT_PUBLIC_SITE_URL": "undefined",
      "process.env.NEXT_PUBLIC_ADSENSE_CLIENT": "undefined",
      "process.env.NEXT_PUBLIC_ADSENSE_SLOT_ICERIK": "undefined",
      "process.env.NEXT_PUBLIC_ADSENSE_SLOT_LISTE": "undefined",
      "process.env.NEXT_PUBLIC_ADSENSE_SLOT_ALT": "undefined",
      "process.env.NEXT_PUBLIC_CONTACT_EMAIL": "undefined",
      "process.env.NEXT_PUBLIC_FEEDBACK_ENDPOINT": "undefined",
      "process.env.NEXT_PUBLIC_HAS_SERVER": "undefined",
      "process.env.STATIC_EXPORT": "undefined",
    },
    legalComments: "none",
  });
  const js = r.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
  const css = fs.readFileSync(`${out}/app.css`, "utf8");
  const themeJs = `(function(){var d=document.documentElement;function a(){var t=d.getAttribute("data-theme"),s=null;try{s=localStorage.getItem("tema")}catch(e){}var dark=t?t==="dark":s?s==="koyu":matchMedia("(prefers-color-scheme: dark)").matches;d.classList.toggle("dark",dark)}a();new MutationObserver(a).observe(d,{attributes:true,attributeFilter:["data-theme"]});})();`;
  const html = `<title>Güncel Vergiler – Vergi Platformu</title>
<meta name="claude:search" content="Türkiye vergi ve ekonomi platformunun çalışan önizlemesi. Maaş, gelir vergisi, MTV, KDV, emlak vergisi, kira, tapu ve harç hesaplayıcıları, güncel vergi oranları, 2027 tahminleri, vergi takvimi ve ekonomi haberleri içerir. Lacivert-beyaz fintech tasarımlı, açık ve koyu temalı çok sayfalı bir site.">
<meta name="claude:viewport-fit-sides" content="cover">
<meta name="description" content="Türkiye vergi hesaplama ve ekonomi platformu önizlemesi">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<script>${themeJs}</script>
<style>
/* VOICE work · IDEA bir fintech ürününün kendisi · PICTURE canlı hesap sonuçları · COLOUR lacivert, beyaz, açık gri, kontrollü yeşil · TYPE Inter · LAYOUT ürünün gerçek sayfaları */
:root{color-scheme:light}:root.dark{color-scheme:dark}
html,body{overflow-x:clip}
${css}
</style>
<div id="app"><div style="padding:48px 16px;font:15px Inter,system-ui,sans-serif;color:#555">Güncel Vergiler yükleniyor…</div></div>
<script>${js}</script>
`;
  fs.writeFileSync(path.join(out, "index.html"), html);
  console.log(`preview: ${(html.length / 1024).toFixed(0)} KB → dist-preview/index.html`);
})();
