-- dues_records was the old per-term dues table; monthly dues (dues_rates + payments)
-- replaced it. Refuse to drop it if it still holds anything, so no data is lost.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM "dues_records") OR EXISTS (SELECT 1 FROM "payments" WHERE "duesRecordId" IS NOT NULL) THEN
    RAISE EXCEPTION 'dues_records still has data: export it before removing the table';
  END IF;
END $$;

-- DropForeignKey
ALTER TABLE "dues_records" DROP CONSTRAINT "dues_records_userId_fkey";

-- DropForeignKey
ALTER TABLE "payments" DROP CONSTRAINT "payments_duesRecordId_fkey";

-- AlterTable
ALTER TABLE "payments" DROP COLUMN "duesRecordId";

-- DropTable
DROP TABLE "dues_records";

-- DropEnum
DROP TYPE "DuesStatus";

