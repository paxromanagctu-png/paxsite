-- AlterEnum
ALTER TYPE "UserStatus" ADD VALUE 'ALUMNI';

-- AlterTable
ALTER TABLE "dues_records" ADD COLUMN     "termId" TEXT;

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "enrolledAt" TIMESTAMP(3),
ADD COLUMN     "membershipEndedAt" TIMESTAMP(3),
ADD COLUMN     "membershipEndsAt" TIMESTAMP(3),
ADD COLUMN     "reminderStage" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "dues_terms" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL,
    "dueDate" TIMESTAMP(3),
    "isCurrent" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dues_terms_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "dues_terms_name_key" ON "dues_terms"("name");

-- CreateIndex
CREATE UNIQUE INDEX "dues_records_userId_termId_key" ON "dues_records"("userId", "termId");

-- AddForeignKey
ALTER TABLE "dues_records" ADD CONSTRAINT "dues_records_termId_fkey" FOREIGN KEY ("termId") REFERENCES "dues_terms"("id") ON DELETE SET NULL ON UPDATE CASCADE;

