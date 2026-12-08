-- Web links on an announcement (up to 3). In SMS each goes as <site>/l/<code>, which
-- redirects to the link and counts the tap (app/l/[code]/route.js).
CREATE TABLE "announcement_links" (
    "id" TEXT NOT NULL,
    "announcementId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "url" TEXT NOT NULL,
    "label" TEXT NOT NULL DEFAULT '',
    "code" TEXT NOT NULL,
    "clicks" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "announcement_links_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "announcement_links_code_key" ON "announcement_links"("code");
CREATE INDEX "announcement_links_announcementId_position_idx" ON "announcement_links"("announcementId", "position");

ALTER TABLE "announcement_links" ADD CONSTRAINT "announcement_links_announcementId_fkey" FOREIGN KEY ("announcementId") REFERENCES "announcements"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Keep Supabase's public API out (see the lock_down_data_api migration).
ALTER TABLE "announcement_links" ENABLE ROW LEVEL SECURITY;
DO $$
DECLARE r text;
BEGIN
  FOREACH r IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r) THEN
      EXECUTE format('REVOKE ALL ON TABLE public.announcement_links FROM %I', r);
    END IF;
  END LOOP;
END $$;
