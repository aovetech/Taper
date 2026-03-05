-- AlterTable
ALTER TABLE "products" ADD COLUMN     "discountPrice" DECIMAL(10,2),
ADD COLUMN     "isBundle" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "isFeatured" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "_ProductBundles" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "_ProductBundles_AB_unique" ON "_ProductBundles"("A", "B");

-- CreateIndex
CREATE INDEX "_ProductBundles_B_index" ON "_ProductBundles"("B");

-- CreateIndex
CREATE INDEX "products_isFeatured_idx" ON "products"("isFeatured");

-- AddForeignKey
ALTER TABLE "_ProductBundles" ADD CONSTRAINT "_ProductBundles_A_fkey" FOREIGN KEY ("A") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ProductBundles" ADD CONSTRAINT "_ProductBundles_B_fkey" FOREIGN KEY ("B") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;
