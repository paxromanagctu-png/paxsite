// Server-only: scheduled jobs are called by Vercel with "Authorization: Bearer <CRON_SECRET>".
import crypto from "node:crypto";

export function cronAuthorized(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || secret.length < 16) return false; // never open when the secret is missing
  const a = Buffer.from(request.headers.get("authorization") || "");
  const b = Buffer.from(`Bearer ${secret}`);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
