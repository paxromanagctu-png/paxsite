-- AlterTable
ALTER TABLE "dues_rates" ADD COLUMN     "endsOn" TIMESTAMP(3),
ADD COLUMN     "name" TEXT NOT NULL DEFAULT '';

