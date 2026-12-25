CREATE TYPE "VendorBusinessType" AS ENUM ('INDIVIDUAL', 'COMPANY');
CREATE TYPE "VendorProfileStatus" AS ENUM (
    'DRAFT',
    'PENDING',
    'NEEDS_INFO',
    'APPROVED',
    'REJECTED'
);
CREATE TYPE "VendorDocumentType" AS ENUM (
    'BUSINESS_REGISTRATION',
    'TOURISM_LICENSE',
    'ID_DOCUMENT',
    'OTHER'
);
CREATE TYPE "VendorDocumentStatus" AS ENUM (
    'PENDING',
    'APPROVED',
    'REJECTED'
);

CREATE TABLE "VendorProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "businessName" VARCHAR(160),
    "businessType" "VendorBusinessType",
    "categories" JSONB,
    "description" TEXT,
    "contactPhone" TEXT,
    "contactEmail" TEXT,
    "whatsapp" TEXT,
    "website" TEXT,
    "address" TEXT,
    "districtId" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "logoPath" TEXT,
    "verificationStatus" "VendorProfileStatus" NOT NULL DEFAULT 'DRAFT',
    "verificationNote" TEXT,
    "submittedAt" TIMESTAMP(3),
    "verifiedAt" TIMESTAMP(3),
    "verifiedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VendorProfile_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "VendorDocument" (
    "id" TEXT NOT NULL,
    "vendorProfileId" TEXT NOT NULL,
    "type" "VendorDocumentType" NOT NULL,
    "filePath" TEXT NOT NULL,
    "status" "VendorDocumentStatus" NOT NULL DEFAULT 'PENDING',
    "reviewNote" TEXT,
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedAt" TIMESTAMP(3),

    CONSTRAINT "VendorDocument_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "VendorProfile_userId_key" ON "VendorProfile"("userId");
CREATE INDEX "VendorProfile_districtId_idx" ON "VendorProfile"("districtId");
CREATE INDEX "VendorDocument_vendorProfileId_status_idx"
    ON "VendorDocument"("vendorProfileId", "status");

ALTER TABLE "VendorProfile"
    ADD CONSTRAINT "VendorProfile_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "VendorProfile"
    ADD CONSTRAINT "VendorProfile_districtId_fkey"
    FOREIGN KEY ("districtId") REFERENCES "District"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "VendorProfile"
    ADD CONSTRAINT "VendorProfile_verifiedById_fkey"
    FOREIGN KEY ("verifiedById") REFERENCES "User"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "VendorDocument"
    ADD CONSTRAINT "VendorDocument_vendorProfileId_fkey"
    FOREIGN KEY ("vendorProfileId") REFERENCES "VendorProfile"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
