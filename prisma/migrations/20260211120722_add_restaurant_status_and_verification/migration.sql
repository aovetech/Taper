-- CreateEnum
CREATE TYPE "RestaurantStatus" AS ENUM ('DRAFT', 'ACTIVE', 'ARCHIVED');

-- AlterTable
ALTER TABLE "restaurants" ADD COLUMN     "coverVideoUrl" TEXT,
ADD COLUMN     "isVerified" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "status" "RestaurantStatus" NOT NULL DEFAULT 'DRAFT';

-- CreateIndex
CREATE INDEX "restaurants_status_idx" ON "restaurants"("status");
