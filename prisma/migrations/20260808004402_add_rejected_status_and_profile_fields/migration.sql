-- AlterEnum
ALTER TYPE "UserStatus" ADD VALUE 'REJECTED';

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "address" TEXT,
ADD COLUMN     "level" TEXT,
ADD COLUMN     "phone" TEXT,
ADD COLUMN     "program" TEXT;
