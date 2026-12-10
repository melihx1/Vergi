/** Tohum verisi: src/data/params/*.json, tahmin yapılandırması ve content/news/*.json dosyalarını veritabanına yükler. */
import { PrismaClient, type DataStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import fs from "node:fs";
import path from "node:path";
import { SEED_PARAMS } from "../src/lib/params";
import { FORECAST } from "../src/lib/forecast";

const db = new PrismaClient();
const CATS: Record<string, [string, string]> = {
  incomeTax: ["gelir-vergileri", "Gelir vergisi tarifesi"], payroll: ["gelir-vergileri", "Bordro parametreleri"], rent: ["gelir-vergileri", "Kira geliri"],
  capitalGains: ["gelir-vergileri", "Değer artış kazancı"], freelance: ["gelir-vergileri", "Serbest meslek"], corporate: ["kurumlar-vergisi", "Kurumlar vergisi"],
  vat: ["tuketim-vergileri", "KDV"], oiv: ["ozel-iletisim-vergisi", "Özel iletişim vergisi"], mtv: ["motorlu-tasit-vergileri", "Motorlu taşıtlar vergisi"],
  property: ["gayrimenkul-vergileri", "Emlak vergisi"], deed: ["harclar", "Tapu harcı"], passport: ["harclar", "Pasaport harcı"], license: ["harclar", "Sürücü belgesi harcı"],
  imei: ["harclar", "IMEI kayıt harcı"], exitFee: ["harclar", "Yurt dışı çıkış harcı"], stamp: ["damga-vergisi", "Damga vergisi"], inheritance: ["veraset-ve-intikal", "Veraset ve intikal vergisi"],
  revaluationRate: ["diger", "Yeniden değerleme oranı"], feeIncreaseRate: ["diger", "Harç/MTV artış oranı"],
};
const CAT_NAMES: Record<string, string> = {
  "gelir-vergileri": "Gelir vergileri", "kurumlar-vergisi": "Kurumlar vergisi", "tuketim-vergileri": "Tüketim vergileri", "motorlu-tasit-vergileri": "Motorlu taşıt vergileri",
  "gayrimenkul-vergileri": "Gayrimenkul vergileri", harclar: "Harçlar", "damga-vergisi": "Damga vergisi", "veraset-ve-intikal": "Veraset ve intikal vergisi",
  "ozel-iletisim-vergisi": "Özel iletişim vergisi", diger: "Diğer vergi ve mali yükümlülükler",
};
const st = (s: string) => s.replace("-", "_") as DataStatus;

async function main() {
  for (const [slug, name] of Object.entries(CAT_NAMES)) await db.taxCategory.upsert({ where: { slug }, update: { name }, create: { slug, name } });
  const cats = Object.fromEntries((await db.taxCategory.findMany()).map((c) => [c.slug, c.id]));
  for (const p of Object.values(SEED_PARAMS)) {
    for (const [key, [cat, name]] of Object.entries(CATS)) {
      const item = (p as unknown as Record<string, { value?: unknown; status: string; source?: { title: string; url?: string; date?: string }; note?: string }>)[key];
      const value = key === "mtv" ? item : item.value;
      await db.taxRecord.upsert({
        where: { key_year_version: { key, year: p.year, version: 1 } },
        update: {},
        create: {
          key, name, year: p.year, categoryId: cats[cat], value: value as object, status: st(item.status), note: item.note,
          sourceTitle: item.source?.title, sourceUrl: item.source?.url, sourceDate: item.source?.date ? new Date(item.source.date) : undefined,
          validFrom: new Date(`${p.year}-01-01`), validTo: new Date(`${p.year}-12-31`), approvedBy: "seed", approvedAt: new Date(),
        },
      });
    }
  }
  if (!(await db.forecastConfig.findFirst({ where: { targetYear: FORECAST.targetYear, archivedAt: null } })))
    await db.forecastConfig.create({ data: { targetYear: FORECAST.targetYear, config: FORECAST as object, calculatedAt: new Date(FORECAST.calculatedAt) } });
  const dir = path.resolve(__dirname, "../content/news");
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json"))) {
    const a = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
    await db.article.upsert({
      where: { slug: a.slug }, update: {},
      create: { slug: a.slug, title: a.title, summary: a.summary, category: a.category, bodyHtml: a.bodyHtml, tags: a.tags, sources: a.sources, author: a.author, origin: a.origin, status: a.status, publishedAt: new Date(a.publishedAt) },
    });
  }
  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    await db.adminUser.upsert({ where: { email: process.env.ADMIN_EMAIL }, update: {}, create: { email: process.env.ADMIN_EMAIL, passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD, 12), role: "admin" } });
  }
  console.log("Tohum verisi yüklendi.");
}
main().finally(() => db.$disconnect());
