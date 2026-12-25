ALTER TABLE "VendorDocument"
    ADD COLUMN "originalName" TEXT NOT NULL DEFAULT '',
    ADD COLUMN "mimeType" TEXT NOT NULL DEFAULT 'application/octet-stream',
    ADD COLUMN "sizeBytes" INTEGER NOT NULL DEFAULT 0;

UPDATE "VendorDocument"
SET "originalName" = "filePath"
WHERE "originalName" = '';

ALTER TABLE "VendorDocument"
    ALTER COLUMN "originalName" DROP DEFAULT,
    ALTER COLUMN "mimeType" DROP DEFAULT,
    ALTER COLUMN "sizeBytes" DROP DEFAULT;

CREATE TABLE "VendorVerificationHistory" (
    "id" TEXT NOT NULL,
    "vendorProfileId" TEXT NOT NULL,
    "previousStatus" "VendorProfileStatus",
    "newStatus" "VendorProfileStatus" NOT NULL,
    "note" TEXT,
    "changedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VendorVerificationHistory_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "VendorDocumentHistory" (
    "id" TEXT NOT NULL,
    "vendorDocumentId" TEXT NOT NULL,
    "previousStatus" "VendorDocumentStatus",
    "newStatus" "VendorDocumentStatus" NOT NULL,
    "note" TEXT,
    "changedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VendorDocumentHistory_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "VendorVerificationHistory_vendorProfileId_createdAt_idx"
    ON "VendorVerificationHistory"("vendorProfileId", "createdAt");
CREATE INDEX "VendorVerificationHistory_changedById_createdAt_idx"
    ON "VendorVerificationHistory"("changedById", "createdAt");
CREATE INDEX "VendorDocumentHistory_vendorDocumentId_createdAt_idx"
    ON "VendorDocumentHistory"("vendorDocumentId", "createdAt");
CREATE INDEX "VendorDocumentHistory_changedById_createdAt_idx"
    ON "VendorDocumentHistory"("changedById", "createdAt");

ALTER TABLE "VendorVerificationHistory"
    ADD CONSTRAINT "VendorVerificationHistory_vendorProfileId_fkey"
    FOREIGN KEY ("vendorProfileId") REFERENCES "VendorProfile"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "VendorVerificationHistory"
    ADD CONSTRAINT "VendorVerificationHistory_changedById_fkey"
    FOREIGN KEY ("changedById") REFERENCES "User"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "VendorDocumentHistory"
    ADD CONSTRAINT "VendorDocumentHistory_vendorDocumentId_fkey"
    FOREIGN KEY ("vendorDocumentId") REFERENCES "VendorDocument"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "VendorDocumentHistory"
    ADD CONSTRAINT "VendorDocumentHistory_changedById_fkey"
    FOREIGN KEY ("changedById") REFERENCES "User"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;
