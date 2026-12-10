// Paylaşımlı hosting (FTP) için tamamen statik site üretir → out/
// Sunucu gerektiren /api ve /admin rotaları statik dışa aktarımla çakıştığından
// derleme süresince geçici olarak kenara alınır, sonra geri konur.
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const stash = path.join(root, ".static-stash");
const MOVE = ["src/app/api", "src/app/admin"];

function moveAside() {
  fs.mkdirSync(stash, { recursive: true });
  for (const rel of MOVE) {
    const from = path.join(root, rel);
    if (fs.existsSync(from)) {
      const to = path.join(stash, rel.replaceAll("/", "__"));
      fs.renameSync(from, to);
    }
  }
}
function restore() {
  if (!fs.existsSync(stash)) return;
  for (const rel of MOVE) {
    const to = path.join(root, rel);
    const from = path.join(stash, rel.replaceAll("/", "__"));
    if (fs.existsSync(from)) {
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.renameSync(from, to);
    }
  }
  fs.rmSync(stash, { recursive: true, force: true });
}

moveAside();
try {
  execSync("npx prisma generate && npx next build", {
    stdio: "inherit",
    cwd: root,
    env: { ...process.env, STATIC_EXPORT: "1" },
  });
  // Apache yapılandırmasını çıktıya kopyala (Next gizli dosyaları kopyalamayabilir).
  const htaccess = path.join(root, "public", ".htaccess");
  if (fs.existsSync(htaccess)) fs.copyFileSync(htaccess, path.join(root, "out", ".htaccess"));
  console.log("\nStatik site hazır: out/ (FTP ile public_html'e yükleyin)");
} finally {
  restore();
}
