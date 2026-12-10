import "server-only";
import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import { db, hasDb } from "./db";

const COOKIE = "mizan_admin";
const MAX_AGE = 60 * 60 * 8;

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET en az 32 karakter olmalı");
  return s;
}
function sign(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export async function verifyCredentials(email: string, password: string): Promise<boolean> {
  if (hasDb()) {
    const u = await db().adminUser.findUnique({ where: { email } });
    if (u) return bcrypt.compare(password, u.passwordHash);
  }
  // Veritabanı yoksa .env içindeki ADMIN_EMAIL / ADMIN_PASSWORD_HASH
  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD_HASH && email === process.env.ADMIN_EMAIL)
    return bcrypt.compare(password, process.env.ADMIN_PASSWORD_HASH);
  await bcrypt.compare(password, "$2a$12$abcdefghijklmnopqrstuuJ7d2YjvXr0lGq3p6E4y1Qe1y5bq1V7y"); // zamanlama eşitleme
  return false;
}

export async function createSession(email: string) {
  const payload = Buffer.from(JSON.stringify({ email, exp: Date.now() + MAX_AGE * 1000 })).toString("base64url");
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: MAX_AGE });
}
export async function destroySession() {
  (await cookies()).delete(COOKIE);
}
export async function currentAdmin(): Promise<string | null> {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  const [payload, sig] = raw.split(".");
  if (!payload || !sig) return null;
  const expected = sign(payload);
  if (expected.length !== sig.length || !timingSafeEqual(Buffer.from(expected), Buffer.from(sig))) return null;
  try {
    const d = JSON.parse(Buffer.from(payload, "base64url").toString());
    return d.exp > Date.now() ? d.email : null;
  } catch {
    return null;
  }
}

/** API anahtarlı (Bearer) erişim — zamanlanmış görevler ve otomasyonlar için. */
export function checkBearer(h: Headers, envName: "NEWS_API_TOKEN" | "DATA_API_TOKEN"): boolean {
  const token = process.env[envName];
  const got = h.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  if (!token || token.length < 24 || got.length !== token.length) return false;
  return timingSafeEqual(Buffer.from(got), Buffer.from(token));
}
