-- CreateEnum
CREATE TYPE "ScheduleStatus" AS ENUM ('PENDING', 'SENDING', 'SENT', 'FAILED', 'CANCELLED');

-- CreateTable
CREATE TABLE "scheduled_sends" (
    "id" TEXT NOT NULL,
    "announcementId" TEXT NOT NULL,
    "channel" "MessageChannel" NOT NULL,
    "smsTo" TEXT,
    "sendAt" TIMESTAMP(3) NOT NULL,
    "status" "ScheduleStatus" NOT NULL DEFAULT 'PENDING',
    "result" TEXT,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sentAt" TIMESTAMP(3),

    CONSTRAINT "scheduled_sends_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "scheduled_sends_status_sendAt_idx" ON "scheduled_sends"("status", "sendAt");

-- AddForeignKey
ALTER TABLE "scheduled_sends" ADD CONSTRAINT "scheduled_sends_announcementId_fkey" FOREIGN KEY ("announcementId") REFERENCES "announcements"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "scheduled_sends" ADD CONSTRAINT "scheduled_sends_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- Keep Supabase's public API out (see the lock_down_data_api migration).
ALTER TABLE "scheduled_sends" ENABLE ROW LEVEL SECURITY;
DO $$
DECLARE r text;
BEGIN
  FOREACH r IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r) THEN
      EXECUTE format('REVOKE ALL ON TABLE public.scheduled_sends FROM %I', r);
    END IF;
  END LOOP;
END $$;
