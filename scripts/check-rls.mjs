// Fails if any table in the public schema doesn't have row-level security on.
// Supabase serves public tables through its REST API, so a new table without RLS
// (and without the anon/authenticated rights taken away) could be read by anyone.
// Run: npm run check:rls   (uses DATABASE_URL; works against Supabase or the local DB)
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
try {
  const rows = await prisma.$queryRaw`SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename`;
  const open = rows.filter((r) => !r.rowsecurity).map((r) => r.tablename);
  const grants = await prisma.$queryRaw`
    SELECT DISTINCT table_name FROM information_schema.role_table_grants
    WHERE table_schema = 'public' AND grantee IN ('anon', 'authenticated')`;
  if (open.length || grants.length) {
    if (open.length) console.error(`Row-level security is OFF for: ${open.join(", ")}`);
    if (grants.length) console.error(`The public API roles can still reach: ${grants.map((g) => g.table_name).join(", ")}`);
    console.error('Add to the migration:  ALTER TABLE "<table>" ENABLE ROW LEVEL SECURITY;  and  REVOKE ALL ON "<table>" FROM anon, authenticated;');
    process.exitCode = 1;
  } else {
    console.log(`All ${rows.length} tables have row-level security on, and the public API roles have no access.`);
  }
} finally {
  await prisma.$disconnect();
}
