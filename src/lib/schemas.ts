import { z } from "zod";
import { NEWS_CATEGORIES } from "./news";

export const newsInputSchema = z.object({
  title: z.string().min(20).max(160),
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).max(100).optional(),
  summary: z.string().min(60).max(400),
  category: z.enum(NEWS_CATEGORIES as [string, ...string[]]),
  bodyHtml: z.string().min(800).max(60000),
  tags: z.array(z.string().max(40)).max(10).default([]),
  sources: z.array(z.object({ title: z.string().min(3).max(200), url: z.string().url().startsWith("https://"), date: z.string().optional() })).min(2, "En az iki bağımsız kaynak gerekli"),
  publishAt: z.string().datetime({ offset: true }).optional(),
  origin: z.enum(["manual", "scheduled-task"]).default("scheduled-task"),
});
export type NewsInput = z.infer<typeof newsInputSchema>;

export const feedbackSchema = z.object({
  page: z.string().startsWith("/").max(200),
  message: z.string().min(10).max(2000),
  email: z.string().email().max(200).optional(),
});

export const pendingChangeSchema = z.object({
  key: z.string().min(2).max(40),
  year: z.number().int().min(2000).max(2100),
  proposed: z.unknown(),
  status: z.enum(["kesin", "dogrulama-bekliyor", "tahmin"]).default("dogrulama-bekliyor"),
  sourceTitle: z.string().max(300),
  sourceUrl: z.string().url(),
  reason: z.string().max(2000).optional(),
});
