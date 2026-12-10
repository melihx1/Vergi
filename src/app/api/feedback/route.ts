import { NextResponse } from "next/server";
import { feedbackSchema } from "@/lib/schemas";
import { db, hasDb } from "@/server/db";
import { logError } from "@/server/log";
import { clientIp, rateLimit } from "@/server/rate-limit";

export async function POST(req: Request) {
  if (!rateLimit(`fb:${clientIp(req.headers)}`, 5, 10 * 60 * 1000)) return NextResponse.json({ error: "Çok fazla istek, lütfen biraz sonra tekrar deneyin" }, { status: 429 });
  const parsed = feedbackSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Mesaj en az 10 karakter olmalı" }, { status: 422 });
  if (!hasDb()) return NextResponse.json({ error: "Geri bildirim şu anda kaydedilemiyor" }, { status: 503 });
  try {
    await db().feedback.create({ data: parsed.data });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (e) {
    await logError("api.feedback", e);
    return NextResponse.json({ error: "Kaydedilemedi" }, { status: 500 });
  }
}
