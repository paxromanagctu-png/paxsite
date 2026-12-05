-- CreateEnum
CREATE TYPE "PersonGroup" AS ENUM ('PATRON', 'PAST_EXECUTIVE', 'KEY_PERSON');

-- CreateTable
CREATE TABLE "society_people" (
    "id" TEXT NOT NULL,
    "group" "PersonGroup" NOT NULL,
    "name" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "term" TEXT,
    "bio" TEXT,
    "photoUrl" TEXT,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "society_people_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "society_people_group_displayOrder_idx" ON "society_people"("group", "displayOrder");
