-- AlterTable
ALTER TABLE "DestinationImage" ADD COLUMN     "mediaAssetId" TEXT;

-- AlterTable
ALTER TABLE "VendorMedia" ADD COLUMN     "mediaAssetId" TEXT;

-- CreateTable
CREATE TABLE "MediaAsset" (
    "id" TEXT NOT NULL,
    "uploadedById" TEXT,
    "storageKey" VARCHAR(512) NOT NULL,
    "originalName" VARCHAR(255) NOT NULL,
    "mimeType" VARCHAR(127) NOT NULL,
    "sizeBytes" BIGINT NOT NULL,
    "checksumSha256" CHAR(64),
    "fileKind" VARCHAR(20) NOT NULL,
    "category" VARCHAR(40),
    "visibility" VARCHAR(20) NOT NULL DEFAULT 'PRIVATE',
    "status" VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    "width" INTEGER,
    "height" INTEGER,
    "metadata" JSONB,
    "deletedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MediaAsset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MediaAssociation" (
    "id" TEXT NOT NULL,
    "mediaAssetId" TEXT NOT NULL,
    "userId" TEXT,
    "tripId" TEXT,
    "vendorListingId" TEXT,
    "bookingId" TEXT,
    "reviewId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MediaAssociation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "MediaAsset_storageKey_key" ON "MediaAsset"("storageKey");

-- CreateIndex
CREATE INDEX "MediaAsset_uploadedById_createdAt_idx" ON "MediaAsset"("uploadedById", "createdAt");

-- CreateIndex
CREATE INDEX "MediaAsset_fileKind_category_idx" ON "MediaAsset"("fileKind", "category");

-- CreateIndex
CREATE INDEX "MediaAsset_status_createdAt_idx" ON "MediaAsset"("status", "createdAt");

-- CreateIndex
CREATE INDEX "MediaAssociation_userId_idx" ON "MediaAssociation"("userId");

-- CreateIndex
CREATE INDEX "MediaAssociation_tripId_idx" ON "MediaAssociation"("tripId");

-- CreateIndex
CREATE INDEX "MediaAssociation_vendorListingId_idx" ON "MediaAssociation"("vendorListingId");

-- CreateIndex
CREATE INDEX "MediaAssociation_bookingId_idx" ON "MediaAssociation"("bookingId");

-- CreateIndex
CREATE INDEX "MediaAssociation_reviewId_idx" ON "MediaAssociation"("reviewId");

-- CreateIndex
CREATE UNIQUE INDEX "MediaAssociation_mediaAssetId_userId_key" ON "MediaAssociation"("mediaAssetId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "MediaAssociation_mediaAssetId_tripId_key" ON "MediaAssociation"("mediaAssetId", "tripId");

-- CreateIndex
CREATE UNIQUE INDEX "MediaAssociation_mediaAssetId_vendorListingId_key" ON "MediaAssociation"("mediaAssetId", "vendorListingId");

-- CreateIndex
CREATE UNIQUE INDEX "MediaAssociation_mediaAssetId_bookingId_key" ON "MediaAssociation"("mediaAssetId", "bookingId");

-- CreateIndex
CREATE UNIQUE INDEX "MediaAssociation_mediaAssetId_reviewId_key" ON "MediaAssociation"("mediaAssetId", "reviewId");

-- CreateIndex
CREATE UNIQUE INDEX "DestinationImage_mediaAssetId_key" ON "DestinationImage"("mediaAssetId");

-- CreateIndex
CREATE UNIQUE INDEX "VendorMedia_mediaAssetId_key" ON "VendorMedia"("mediaAssetId");

-- AddForeignKey
ALTER TABLE "DestinationImage" ADD CONSTRAINT "DestinationImage_mediaAssetId_fkey" FOREIGN KEY ("mediaAssetId") REFERENCES "MediaAsset"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MediaAsset" ADD CONSTRAINT "MediaAsset_uploadedById_fkey" FOREIGN KEY ("uploadedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MediaAssociation" ADD CONSTRAINT "MediaAssociation_mediaAssetId_fkey" FOREIGN KEY ("mediaAssetId") REFERENCES "MediaAsset"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MediaAssociation" ADD CONSTRAINT "MediaAssociation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MediaAssociation" ADD CONSTRAINT "MediaAssociation_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MediaAssociation" ADD CONSTRAINT "MediaAssociation_vendorListingId_fkey" FOREIGN KEY ("vendorListingId") REFERENCES "VendorListing"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MediaAssociation" ADD CONSTRAINT "MediaAssociation_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MediaAssociation" ADD CONSTRAINT "MediaAssociation_reviewId_fkey" FOREIGN KEY ("reviewId") REFERENCES "VendorReview"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VendorMedia" ADD CONSTRAINT "VendorMedia_mediaAssetId_fkey" FOREIGN KEY ("mediaAssetId") REFERENCES "MediaAsset"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Add CHECK constraints
ALTER TABLE "MediaAsset"
ADD CONSTRAINT "MediaAsset_storageKey_nonempty_check"
CHECK (btrim("storageKey") <> '');

ALTER TABLE "MediaAsset"
ADD CONSTRAINT "MediaAsset_originalName_nonempty_check"
CHECK (btrim("originalName") <> '');

ALTER TABLE "MediaAsset"
ADD CONSTRAINT "MediaAsset_mimeType_nonempty_check"
CHECK (btrim("mimeType") <> '');

ALTER TABLE "MediaAsset"
ADD CONSTRAINT "MediaAsset_sizeBytes_check"
CHECK ("sizeBytes" > 0);

ALTER TABLE "MediaAsset"
ADD CONSTRAINT "MediaAsset_checksumSha256_check"
CHECK ("checksumSha256" IS NULL OR "checksumSha256" ~ '^[A-Fa-f0-9]{64}$');

ALTER TABLE "MediaAsset"
ADD CONSTRAINT "MediaAsset_fileKind_check"
CHECK ("fileKind" IN ('IMAGE', 'VIDEO', 'DOCUMENT', 'OTHER'));

ALTER TABLE "MediaAsset"
ADD CONSTRAINT "MediaAsset_documentCategory_check"
CHECK (
    "category" IS NULL
    OR "category" IN (
        'IDENTITY_DOCUMENT',
        'TRAVEL_DOCUMENT',
        'BOOKING_DOCUMENT',
        'RECEIPT',
        'INVOICE',
        'CERTIFICATE',
        'OTHER'
    )
);

ALTER TABLE "MediaAsset"
ADD CONSTRAINT "MediaAsset_documentCategory_required_check"
CHECK ("fileKind" <> 'DOCUMENT' OR "category" IS NOT NULL);

ALTER TABLE "MediaAsset"
ADD CONSTRAINT "MediaAsset_visibility_check"
CHECK ("visibility" IN ('PRIVATE', 'TRIP_MEMBERS', 'VENDOR_ONLY', 'PUBLIC'));

ALTER TABLE "MediaAsset"
ADD CONSTRAINT "MediaAsset_status_check"
CHECK ("status" IN ('ACTIVE', 'QUARANTINED', 'DELETED'));

ALTER TABLE "MediaAsset"
ADD CONSTRAINT "MediaAsset_deletedAt_check"
CHECK (
    ("status" = 'DELETED' AND "deletedAt" IS NOT NULL)
    OR ("status" <> 'DELETED' AND "deletedAt" IS NULL)
);

ALTER TABLE "MediaAsset"
ADD CONSTRAINT "MediaAsset_dimensions_check"
CHECK (
    ("width" IS NULL AND "height" IS NULL)
    OR ("width" > 0 AND "height" > 0)
);

ALTER TABLE "MediaAssociation"
ADD CONSTRAINT "MediaAssociation_exactly_one_entity_check"
CHECK (
    (CASE WHEN "userId" IS NULL THEN 0 ELSE 1 END)
    + (CASE WHEN "tripId" IS NULL THEN 0 ELSE 1 END)
    + (CASE WHEN "vendorListingId" IS NULL THEN 0 ELSE 1 END)
    + (CASE WHEN "bookingId" IS NULL THEN 0 ELSE 1 END)
    + (CASE WHEN "reviewId" IS NULL THEN 0 ELSE 1 END)
    = 1
);
