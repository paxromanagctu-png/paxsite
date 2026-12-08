-- Who a scheduled send goes to: an email group, and people outside the platform.
ALTER TABLE "scheduled_sends" ADD COLUMN     "emailTo" TEXT,
ADD COLUMN     "extra" TEXT[] DEFAULT ARRAY[]::TEXT[];
