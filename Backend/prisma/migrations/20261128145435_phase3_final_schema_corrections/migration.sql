/*
  Warnings:

  - A unique constraint covering the columns `[id,tripId]` on the table `Booking` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[id,userId]` on the table `Trip` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "AISuggestion" DROP CONSTRAINT "AISuggestion_tripId_fkey";

-- DropIndex
DROP INDEX "AISuggestion_tripId_idx";

-- DropIndex
DROP INDEX "TripBudget_tripId_idx";

-- DropIndex
DROP INDEX "TripDay_tripId_idx";

-- AlterTable
ALTER TABLE "Booking" ADD COLUMN     "vendorListingId" TEXT;

-- AlterTable
ALTER TABLE "VendorPackage" ADD COLUMN     "listingId" TEXT;

-- CreateTable
CREATE TABLE "VendorListing" (
    "id" TEXT NOT NULL,
    "vendorId" TEXT NOT NULL,
    "title" VARCHAR(160) NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VendorListing_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "VendorListing_vendorId_idx" ON "VendorListing"("vendorId");

-- CreateIndex
CREATE INDEX "VendorListing_isActive_idx" ON "VendorListing"("isActive");

-- CreateIndex
CREATE INDEX "AISuggestion_tripId_userId_idx" ON "AISuggestion"("tripId", "userId");

-- CreateIndex
CREATE INDEX "Booking_vendorListingId_idx" ON "Booking"("vendorListingId");

-- CreateIndex
CREATE UNIQUE INDEX "Booking_id_tripId_key" ON "Booking"("id", "tripId");

-- CreateIndex
CREATE UNIQUE INDEX "Trip_id_userId_key" ON "Trip"("id", "userId");

-- CreateIndex
CREATE INDEX "VendorPackage_listingId_idx" ON "VendorPackage"("listingId");

-- AddForeignKey
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_vendorListingId_fkey" FOREIGN KEY ("vendorListingId") REFERENCES "VendorListing"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VendorListing" ADD CONSTRAINT "VendorListing_vendorId_fkey" FOREIGN KEY ("vendorId") REFERENCES "Vendor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VendorPackage" ADD CONSTRAINT "VendorPackage_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES "VendorListing"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripAccommodation" ADD CONSTRAINT "TripAccommodation_vendorListingId_fkey" FOREIGN KEY ("vendorListingId") REFERENCES "VendorListing"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripAccommodation" ADD CONSTRAINT "TripAccommodation_bookingId_tripId_fkey" FOREIGN KEY ("bookingId", "tripId") REFERENCES "Booking"("id", "tripId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripTransport" ADD CONSTRAINT "TripTransport_vendorListingId_fkey" FOREIGN KEY ("vendorListingId") REFERENCES "VendorListing"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripTransport" ADD CONSTRAINT "TripTransport_bookingId_tripId_fkey" FOREIGN KEY ("bookingId", "tripId") REFERENCES "Booking"("id", "tripId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripMeal" ADD CONSTRAINT "TripMeal_vendorListingId_fkey" FOREIGN KEY ("vendorListingId") REFERENCES "VendorListing"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripMeal" ADD CONSTRAINT "TripMeal_bookingId_tripId_fkey" FOREIGN KEY ("bookingId", "tripId") REFERENCES "Booking"("id", "tripId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripActivity" ADD CONSTRAINT "TripActivity_vendorListingId_fkey" FOREIGN KEY ("vendorListingId") REFERENCES "VendorListing"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripActivity" ADD CONSTRAINT "TripActivity_bookingId_tripId_fkey" FOREIGN KEY ("bookingId", "tripId") REFERENCES "Booking"("id", "tripId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AISuggestion" ADD CONSTRAINT "AISuggestion_tripId_userId_fkey" FOREIGN KEY ("tripId", "userId") REFERENCES "Trip"("id", "userId") ON DELETE CASCADE ON UPDATE CASCADE;
