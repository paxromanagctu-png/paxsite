-- Supabase publishes every table in the "public" schema through its REST API
-- (PostgREST), reachable with the project's anon key, which is designed to be
-- public. This site never uses that API (it talks to Postgres through Prisma), so:
--   1. turn on row-level security on every table, with no policies: the API's
--      roles (anon, authenticated) can't see or change any row;
--   2. take away those roles' rights on the tables altogether.
-- Prisma connects as the tables' owner (or a role with BYPASSRLS), which row-level
-- security doesn't apply to, so the site itself is unaffected.
-- New tables: add "ENABLE ROW LEVEL SECURITY" to their migration (see the
-- check in scripts/check-rls.mjs).
DO $$
DECLARE
  t record;
  r text;
BEGIN
  FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t.tablename);
  END LOOP;

  FOREACH r IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r) THEN
      EXECUTE format('REVOKE ALL ON ALL TABLES IN SCHEMA public FROM %I', r);
      EXECUTE format('REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM %I', r);
      EXECUTE format('REVOKE ALL ON ALL FUNCTIONS IN SCHEMA public FROM %I', r);
      EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM %I', r);
      EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM %I', r);
      EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON FUNCTIONS FROM %I', r);
    END IF;
  END LOOP;
END $$;
