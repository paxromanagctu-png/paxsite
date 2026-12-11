// Server-only: simple rate limits stored in the database, so they hold across
// serverless instances. One atomic statement per check.
import { prisma } from "@/lib/prisma";

/**
 * Count one attempt for `key`; allow at most `limit` per `windowSeconds`.
 * Returns { ok, count, retryAfter (seconds) }. If the database is unreachable the
 * attempt is allowed (the action itself will fail anyway).
 */
export async function rateLimit(key, limit, windowSeconds) {
  const now = new Date();
  const reset = new Date(now.getTime() + windowSeconds * 1000);
  try {
    const [row] = await prisma.$queryRaw`
      INSERT INTO rate_limits ("key", "count", "resetAt") VALUES (${key}, 1, ${reset})
      ON CONFLICT ("key") DO UPDATE SET
        "count"   = CASE WHEN rate_limits."resetAt" < ${now} THEN 1 ELSE rate_limits."count" + 1 END,
        "resetAt" = CASE WHEN rate_limits."resetAt" < ${now} THEN ${reset} ELSE rate_limits."resetAt" END
      RETURNING "count", "resetAt"`;
    const retryAfter = Math.max(1, Math.ceil((new Date(row.resetAt) - now) / 1000));
    return { ok: row.count <= limit, count: row.count, retryAfter };
  } catch (err) {
    console.error("[rateLimit]", err.message);
    return { ok: true, count: 0, retryAfter: 0 };
  }
}

/**
 * Is `key` already at its limit? Looks without counting an attempt, for limits
 * that only count failures (see sign-in in lib/authOptions.js).
 */
export async function isRateLimited(key, limit) {
  try {
    const row = await prisma.rateLimit.findUnique({ where: { key } });
    if (!row || row.resetAt < new Date() || row.count < limit) return { limited: false, retryAfter: 0 };
    return { limited: true, retryAfter: Math.max(1, Math.ceil((row.resetAt - Date.now()) / 1000)) };
  } catch {
    return { limited: false, retryAfter: 0 };
  }
}

/** Forget the attempts for `key` (e.g. after a successful sign-in). */
export function clearRateLimit(key) {
  return prisma.rateLimit.deleteMany({ where: { key } }).catch(() => {});
}

/** Remove expired counters (called by the daily job). */
export function pruneRateLimits() {
  return prisma.rateLimit.deleteMany({ where: { resetAt: { lt: new Date() } } });
}

/** The visitor's IP address as seen by Vercel (or "local"). */
export function clientIp(request) {
  const h = request.headers;
  return h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",")[0].trim() || "local";
}
