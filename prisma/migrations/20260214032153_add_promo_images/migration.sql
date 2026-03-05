-- AlterTable
ALTER TABLE "restaurants" ADD COLUMN     "promoImages" TEXT[] DEFAULT ARRAY[]::TEXT[];
