// content/news/*.json dosyalarını tek bir indeks dosyasına toplar (önizleme ve tohum verisi için).
import fs from "node:fs";
import path from "node:path";
const dir = path.resolve("content/news");
const items = fs.readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")));
items.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
fs.writeFileSync("src/data/news.generated.json", JSON.stringify(items, null, 2) + "\n");
console.log(`news index: ${items.length} haber`);
