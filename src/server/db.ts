import { PrismaClient } from "@prisma/client";

const g = globalThis as unknown as { prisma?: PrismaClient };
export const hasDb = () => !!process.env.DATABASE_URL;
export function db(): PrismaClient {
  if (!g.prisma) g.prisma = new PrismaClient();
  return g.prisma;
}
