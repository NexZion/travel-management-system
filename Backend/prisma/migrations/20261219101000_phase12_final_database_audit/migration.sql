-- DropForeignKey
ALTER TABLE "PackageType" DROP CONSTRAINT "PackageType_categoryId_fkey";

-- DropForeignKey
ALTER TABLE "Vendor" DROP CONSTRAINT "Vendor_categoryId_fkey";

-- DropForeignKey
ALTER TABLE "Vendor" DROP CONSTRAINT "Vendor_fieldSetId_fkey";

-- DropForeignKey
ALTER TABLE "VendorPackage" DROP CONSTRAINT "VendorPackage_packageTypeId_fkey";

-- DropIndex
DROP INDEX "DestinationCategoryMapping_destinationId_idx";

-- DropIndex
DROP INDEX "FieldSetField_fieldSetId_idx";

-- DropIndex
DROP INDEX "PlanWarning_tripId_idx";

-- DropIndex
DROP INDEX "RoutePlan_tripId_idx";

-- DropIndex
DROP INDEX "TripAccommodation_bookingId_idx";

-- DropIndex
DROP INDEX "TripActivity_bookingId_idx";

-- DropIndex
DROP INDEX "TripActivity_tripId_idx";

-- DropIndex
DROP INDEX "TripMeal_bookingId_idx";

-- DropIndex
DROP INDEX "TripMeal_tripId_idx";

-- DropIndex
DROP INDEX "TripPlace_tripId_idx";

-- DropIndex
DROP INDEX "TripTransport_bookingId_idx";

-- DropIndex
DROP INDEX "TripTransport_tripId_idx";

-- DropIndex
DROP INDEX "VendorFieldValue_vendorId_idx";

-- DropIndex
DROP INDEX "VendorReview_bookingId_idx";

-- AlterTable
ALTER TABLE "VendorPackage" ALTER COLUMN "basePrice" SET DATA TYPE DECIMAL(12,2);

-- CreateIndex
CREATE INDEX "EmailVerification_userId_idx" ON "EmailVerification"("userId");

-- CreateIndex
CREATE INDEX "MarketplaceVendorResponse_requirementId_currency_idx" ON "MarketplaceVendorResponse"("requirementId", "currency");

-- CreateIndex
CREATE INDEX "PackageType_categoryId_idx" ON "PackageType"("categoryId");

-- CreateIndex
CREATE INDEX "PackageTypeField_fieldId_idx" ON "PackageTypeField"("fieldId");

-- CreateIndex
CREATE UNIQUE INDEX "PackageTypeField_fieldSetId_fieldId_key" ON "PackageTypeField"("fieldSetId", "fieldId");

-- CreateIndex
CREATE INDEX "PlanWarning_tripId_dayId_idx" ON "PlanWarning"("tripId", "dayId");

-- CreateIndex
CREATE INDEX "RefreshToken_userId_idx" ON "RefreshToken"("userId");

-- CreateIndex
CREATE INDEX "RolePermission_permissionId_idx" ON "RolePermission"("permissionId");

-- CreateIndex
CREATE UNIQUE INDEX "RolePermission_roleId_permissionId_key" ON "RolePermission"("roleId", "permissionId");

-- CreateIndex
CREATE INDEX "RoutePlan_tripId_dayId_idx" ON "RoutePlan"("tripId", "dayId");

-- CreateIndex
CREATE INDEX "Trip_clonedFromTripId_idx" ON "Trip"("clonedFromTripId");

-- CreateIndex
CREATE INDEX "TripAccommodation_bookingId_tripId_idx" ON "TripAccommodation"("bookingId", "tripId");

-- CreateIndex
CREATE INDEX "TripActivity_tripId_dayId_idx" ON "TripActivity"("tripId", "dayId");

-- CreateIndex
CREATE INDEX "TripActivity_bookingId_tripId_idx" ON "TripActivity"("bookingId", "tripId");

-- CreateIndex
CREATE INDEX "TripDay_startPlaceId_idx" ON "TripDay"("startPlaceId");

-- CreateIndex
CREATE INDEX "TripDay_endPlaceId_idx" ON "TripDay"("endPlaceId");

-- CreateIndex
CREATE INDEX "TripMeal_tripId_dayId_idx" ON "TripMeal"("tripId", "dayId");

-- CreateIndex
CREATE INDEX "TripMeal_bookingId_tripId_idx" ON "TripMeal"("bookingId", "tripId");

-- CreateIndex
CREATE INDEX "TripPlace_tripId_dayId_idx" ON "TripPlace"("tripId", "dayId");

-- CreateIndex
CREATE INDEX "TripPlace_destinationId_idx" ON "TripPlace"("destinationId");

-- CreateIndex
CREATE INDEX "TripTransport_tripId_dayId_idx" ON "TripTransport"("tripId", "dayId");

-- CreateIndex
CREATE INDEX "TripTransport_bookingId_tripId_idx" ON "TripTransport"("bookingId", "tripId");

-- CreateIndex
CREATE INDEX "UserRole_roleId_idx" ON "UserRole"("roleId");

-- CreateIndex
CREATE UNIQUE INDEX "UserRole_userId_roleId_key" ON "UserRole"("userId", "roleId");

-- CreateIndex
CREATE INDEX "Vendor_fieldSetId_idx" ON "Vendor"("fieldSetId");

-- CreateIndex
CREATE INDEX "VendorMedia_vendorId_idx" ON "VendorMedia"("vendorId");

-- CreateIndex
CREATE INDEX "VendorPackage_vendorId_idx" ON "VendorPackage"("vendorId");

-- CreateIndex
CREATE INDEX "VendorPackage_packageTypeId_idx" ON "VendorPackage"("packageTypeId");

-- CreateIndex
CREATE INDEX "VendorPackageFieldValue_fieldId_idx" ON "VendorPackageFieldValue"("fieldId");

-- CreateIndex
CREATE UNIQUE INDEX "VendorPackageFieldValue_packageId_fieldId_key" ON "VendorPackageFieldValue"("packageId", "fieldId");

-- AddForeignKey
ALTER TABLE "UserDestinationInteraction" ADD CONSTRAINT "UserDestinationInteraction_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserDestinationInteraction" ADD CONSTRAINT "UserDestinationInteraction_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "Destination"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vendor" ADD CONSTRAINT "Vendor_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "VendorCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vendor" ADD CONSTRAINT "Vendor_fieldSetId_fkey" FOREIGN KEY ("fieldSetId") REFERENCES "FieldSet"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PackageType" ADD CONSTRAINT "PackageType_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "VendorCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VendorPackage" ADD CONSTRAINT "VendorPackage_packageTypeId_fkey" FOREIGN KEY ("packageTypeId") REFERENCES "PackageType"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "UserDestinationInteraction"
ADD CONSTRAINT "UserDestinationInteraction_action_check"
CHECK ("action" IN ('view', 'click', 'save', 'book'));

ALTER TABLE "VendorPackage"
ADD CONSTRAINT "VendorPackage_basePrice_check"
CHECK ("basePrice" >= 0);

ALTER TABLE "Destination"
ADD CONSTRAINT "Destination_coordinates_check"
CHECK ("latitude" BETWEEN -90 AND 90 AND "longitude" BETWEEN -180 AND 180);

ALTER TABLE "Destination"
ADD CONSTRAINT "Destination_entryFee_check"
CHECK ("entryFee" IS NULL OR "entryFee" >= 0);

ALTER TABLE "Destination"
ADD CONSTRAINT "Destination_rating_check"
CHECK ("rating" IS NULL OR "rating" BETWEEN 0 AND 5);

ALTER TABLE "Destination"
ADD CONSTRAINT "Destination_reviewCount_check"
CHECK ("reviewCount" IS NULL OR "reviewCount" >= 0);

ALTER TABLE "Destination"
ADD CONSTRAINT "Destination_averageVisitDurationMinutes_check"
CHECK ("averageVisitDurationMinutes" >= 0);

ALTER TABLE "District"
ADD CONSTRAINT "District_center_coordinates_check"
CHECK (
    ("centerLatitude" IS NULL AND "centerLongitude" IS NULL)
    OR (
        "centerLatitude" IS NOT NULL
        AND "centerLongitude" IS NOT NULL
        AND "centerLatitude" BETWEEN -90 AND 90
        AND "centerLongitude" BETWEEN -180 AND 180
    )
);

ALTER TABLE "DestinationTag"
ADD CONSTRAINT "DestinationTag_confidence_check"
CHECK ("confidence" BETWEEN 0 AND 1);

ALTER TABLE "TripAccommodation"
ADD CONSTRAINT "TripAccommodation_coordinates_check"
CHECK (
    ("latitude" IS NULL AND "longitude" IS NULL)
    OR (
        "latitude" IS NOT NULL
        AND "longitude" IS NOT NULL
        AND "latitude" BETWEEN -90 AND 90
        AND "longitude" BETWEEN -180 AND 180
    )
);

ALTER TABLE "Vendor"
ADD CONSTRAINT "Vendor_reviewCount_check"
CHECK ("reviewCount" >= 0);

ALTER TABLE "Vendor"
ADD CONSTRAINT "Vendor_averageRating_check"
CHECK ("averageRating" BETWEEN 0 AND 5);

ALTER TABLE "RoutePlan"
ADD CONSTRAINT "RoutePlan_nonnegative_metrics_check"
CHECK (
    ("originalDistanceKm" IS NULL OR "originalDistanceKm" >= 0)
    AND ("optimizedDistanceKm" IS NULL OR "optimizedDistanceKm" >= 0)
    AND ("originalDurationMin" IS NULL OR "originalDurationMin" >= 0)
    AND ("optimizedDurationMin" IS NULL OR "optimizedDurationMin" >= 0)
);
