import { NextResponse } from "next/server";
import { db, hasDb } from "@/server/db";
export const dynamic = "force-dynamic";
export async function GET() {
  let database: "yok" | "ok" | "hata" = "yok";
  if (hasDb()) {
    try { await db().$queryRaw`SELECT 1`; database = "ok"; } catch { database = "hata"; }
  }
  return NextResponse.json({ ok: database !== "hata", database, time: new Date().toISOString() }, { status: database === "hata" ? 503 : 200 });
}
