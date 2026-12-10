import { db, hasDb } from "./db";

/** Hataları konsola ve (varsa) veritabanındaki ErrorLog tablosuna yazar; yönetim panelinden incelenir. */
export async function logError(source: string, err: unknown, context?: Record<string, unknown>) {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`[${source}]`, message, context ?? "");
  if (!hasDb()) return;
  try {
    await db().errorLog.create({ data: { source, message: message.slice(0, 2000), context: (context ?? {}) as object } });
  } catch {
    /* log yazılamazsa sessizce geç */
  }
}
