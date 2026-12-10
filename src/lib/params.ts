import p2024 from "@/data/params/2024.json";
import p2025 from "@/data/params/2025.json";
import p2026 from "@/data/params/2026.json";
import type { YearParams } from "./types";

/**
 * Seed (tohum) veri seti. Üretimde bu veriler veritabanına yüklenir ve
 * yönetim panelinden güncellenir; Next.js sunucusu önce veritabanını okur.
 */
export const SEED_PARAMS: Record<number, YearParams> = {
  2024: p2024 as unknown as YearParams,
  2025: p2025 as unknown as YearParams,
  2026: p2026 as unknown as YearParams,
};

export const OFFICIAL_YEARS = Object.keys(SEED_PARAMS).map(Number).sort();
export const CURRENT_YEAR = 2026;
export const FORECAST_YEAR = 2027;
