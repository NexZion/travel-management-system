-- CreateEnum
CREATE TYPE "VendorListingCategory" AS ENUM ('ACCOMMODATION', 'RESTAURANT', 'TRANSPORT', 'ACTIVITY', 'GUIDE');

-- CreateEnum
CREATE TYPE "VendorListingStatus" AS ENUM ('DRAFT', 'ACTIVE', 'PAUSED', 'ARCHIVED');

-- CreateTable
CREATE TABLE "VendorServiceListing" (
    "id" TEXT NOT NULL,
    "vendorProfileId" TEXT NOT NULL,
    "category" "VendorListingCategory" NOT NULL,
    "title" VARCHAR(160) NOT NULL,
    "description" TEXT,
    "attributes" JSONB NOT NULL,
    "status" "VendorListingStatus" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VendorServiceListing_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "VendorServiceListing_vendorProfileId_status_idx" ON "VendorServiceListing"("vendorProfileId", "status");

-- CreateIndex
CREATE INDEX "VendorServiceListing_category_status_idx" ON "VendorServiceListing"("category", "status");

-- AddForeignKey
ALTER TABLE "VendorServiceListing" ADD CONSTRAINT "VendorServiceListing_vendorProfileId_fkey" FOREIGN KEY ("vendorProfileId") REFERENCES "VendorProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
