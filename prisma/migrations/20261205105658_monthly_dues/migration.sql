-- DropForeignKey
ALTER TABLE "dues_records" DROP CONSTRAINT "dues_records_termId_fkey";

-- DropIndex
DROP INDEX "dues_records_userId_termId_key";

-- AlterTable
ALTER TABLE "dues_records" DROP COLUMN "termId";

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "duesFrom" TIMESTAMP(3);

-- DropTable
DROP TABLE "dues_terms";

-- CreateTable
CREATE TABLE "dues_rates" (
    "id" TEXT NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL,
    "startsOn" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dues_rates_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "dues_rates_startsOn_key" ON "dues_rates"("startsOn");

