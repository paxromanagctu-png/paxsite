import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis;

// Connections per running copy of the server. On Vercel one copy answers many
// requests at the same time, so with connection_limit=1 they queue for a single
// connection and fail after pool_timeout (10 s by default) when many members are
// signed in. Through Supabase's pooler (pgbouncer=true, port 6543) a few
// connections per copy are cheap, so make sure there are at least 5, waiting up
// to 20 s. Values already in DATABASE_URL that are higher are kept.
const MIN_CONNECTIONS = 5;
const POOL_TIMEOUT_SECONDS = 20;

function databaseUrl() {
  const raw = process.env.DATABASE_URL;
  if (!raw) return undefined;
  try {
    const url = new URL(raw);
    if (url.searchParams.get("pgbouncer") !== "true") return raw; // direct connection: leave as set
    const limit = Number(url.searchParams.get("connection_limit"));
    if (!limit || limit < MIN_CONNECTIONS) url.searchParams.set("connection_limit", String(MIN_CONNECTIONS));
    if (!url.searchParams.get("pool_timeout")) url.searchParams.set("pool_timeout", String(POOL_TIMEOUT_SECONDS));
    return url.toString();
  } catch {
    return raw;
  }
}

const url = databaseUrl();
export const prisma = globalForPrisma.prisma || new PrismaClient(url ? { datasources: { db: { url } } } : undefined);

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export default prisma;
