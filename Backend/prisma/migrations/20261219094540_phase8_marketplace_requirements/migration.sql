-- CreateTable
CREATE TABLE "MarketplaceRequirement" (
    "id" TEXT NOT NULL,
    "requesterId" TEXT NOT NULL,
    "tripId" TEXT,
    "categoryId" TEXT,
    "title" VARCHAR(160) NOT NULL,
    "details" TEXT,
    "budgetMin" DECIMAL(12,2),
    "budgetMax" DECIMAL(12,2),
    "currency" CHAR(3) NOT NULL DEFAULT 'LKR',
    "status" VARCHAR(24) NOT NULL DEFAULT 'DRAFT',
    "startsOn" DATE,
    "endsOn" DATE,
    "expiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MarketplaceRequirement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MarketplaceVendorResponse" (
    "id" TEXT NOT NULL,
    "requirementId" TEXT NOT NULL,
    "vendorId" TEXT NOT NULL,
    "currency" CHAR(3) NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'INVITED',
    "message" VARCHAR(2000),
    "respondedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MarketplaceVendorResponse_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MarketplaceOffer" (
    "id" TEXT NOT NULL,
    "responseId" TEXT NOT NULL,
    "bookingId" TEXT,
    "amount" DECIMAL(12,2) NOT NULL,
    "currency" CHAR(3) NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
    "terms" VARCHAR(2000),
    "validUntil" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MarketplaceOffer_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MarketplaceRequirement_requesterId_status_createdAt_idx" ON "MarketplaceRequirement"("requesterId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "MarketplaceRequirement_tripId_idx" ON "MarketplaceRequirement"("tripId");

-- CreateIndex
CREATE INDEX "MarketplaceRequirement_categoryId_status_idx" ON "MarketplaceRequirement"("categoryId", "status");

-- CreateIndex
CREATE INDEX "MarketplaceRequirement_status_expiresAt_idx" ON "MarketplaceRequirement"("status", "expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "MarketplaceRequirement_id_currency_key" ON "MarketplaceRequirement"("id", "currency");

-- CreateIndex
CREATE INDEX "MarketplaceVendorResponse_vendorId_status_createdAt_idx" ON "MarketplaceVendorResponse"("vendorId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "MarketplaceVendorResponse_requirementId_status_idx" ON "MarketplaceVendorResponse"("requirementId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "MarketplaceVendorResponse_requirementId_vendorId_key" ON "MarketplaceVendorResponse"("requirementId", "vendorId");

-- CreateIndex
CREATE UNIQUE INDEX "MarketplaceVendorResponse_id_currency_key" ON "MarketplaceVendorResponse"("id", "currency");

-- CreateIndex
CREATE UNIQUE INDEX "MarketplaceOffer_bookingId_key" ON "MarketplaceOffer"("bookingId");

-- CreateIndex
CREATE INDEX "MarketplaceOffer_responseId_currency_status_idx" ON "MarketplaceOffer"("responseId", "currency", "status");

-- CreateIndex
CREATE INDEX "MarketplaceOffer_status_validUntil_idx" ON "MarketplaceOffer"("status", "validUntil");

-- AddForeignKey
ALTER TABLE "MarketplaceRequirement" ADD CONSTRAINT "MarketplaceRequirement_requesterId_fkey" FOREIGN KEY ("requesterId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MarketplaceRequirement" ADD CONSTRAINT "MarketplaceRequirement_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MarketplaceRequirement" ADD CONSTRAINT "MarketplaceRequirement_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "VendorCategory"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MarketplaceVendorResponse" ADD CONSTRAINT "MarketplaceVendorResponse_requirementId_currency_fkey" FOREIGN KEY ("requirementId", "currency") REFERENCES "MarketplaceRequirement"("id", "currency") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MarketplaceVendorResponse" ADD CONSTRAINT "MarketplaceVendorResponse_vendorId_fkey" FOREIGN KEY ("vendorId") REFERENCES "Vendor"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MarketplaceOffer" ADD CONSTRAINT "MarketplaceOffer_responseId_currency_fkey" FOREIGN KEY ("responseId", "currency") REFERENCES "MarketplaceVendorResponse"("id", "currency") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MarketplaceOffer" ADD CONSTRAINT "MarketplaceOffer_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Add CHECK constraints
ALTER TABLE "MarketplaceRequirement"
ADD CONSTRAINT "MarketplaceRequirement_title_nonempty_check"
CHECK (btrim("title") <> '');

ALTER TABLE "MarketplaceRequirement"
ADD CONSTRAINT "MarketplaceRequirement_status_check"
CHECK ("status" IN ('DRAFT', 'OPEN', 'OFFERS_RECEIVED', 'ACCEPTED', 'CLOSED', 'CANCELLED', 'EXPIRED'));

ALTER TABLE "MarketplaceRequirement"
ADD CONSTRAINT "MarketplaceRequirement_currency_check"
CHECK ("currency" ~ '^[A-Z]{3}$');

ALTER TABLE "MarketplaceRequirement"
ADD CONSTRAINT "MarketplaceRequirement_budgetMin_check"
CHECK ("budgetMin" IS NULL OR "budgetMin" >= 0);

ALTER TABLE "MarketplaceRequirement"
ADD CONSTRAINT "MarketplaceRequirement_budgetMax_check"
CHECK ("budgetMax" IS NULL OR "budgetMax" >= 0);

ALTER TABLE "MarketplaceRequirement"
ADD CONSTRAINT "MarketplaceRequirement_budgetOrder_check"
CHECK ("budgetMin" IS NULL OR "budgetMax" IS NULL OR "budgetMin" <= "budgetMax");

ALTER TABLE "MarketplaceRequirement"
ADD CONSTRAINT "MarketplaceRequirement_dateOrder_check"
CHECK ("startsOn" IS NULL OR "endsOn" IS NULL OR "startsOn" <= "endsOn");

ALTER TABLE "MarketplaceVendorResponse"
ADD CONSTRAINT "MarketplaceVendorResponse_status_check"
CHECK ("status" IN ('INVITED', 'RESPONDED', 'DECLINED', 'WITHDRAWN', 'EXPIRED'));

ALTER TABLE "MarketplaceVendorResponse"
ADD CONSTRAINT "MarketplaceVendorResponse_currency_check"
CHECK ("currency" ~ '^[A-Z]{3}$');

ALTER TABLE "MarketplaceOffer"
ADD CONSTRAINT "MarketplaceOffer_status_check"
CHECK ("status" IN ('DRAFT', 'SUBMITTED', 'ACCEPTED', 'REJECTED', 'WITHDRAWN', 'EXPIRED'));

ALTER TABLE "MarketplaceOffer"
ADD CONSTRAINT "MarketplaceOffer_amount_check"
CHECK ("amount" > 0);

ALTER TABLE "MarketplaceOffer"
ADD CONSTRAINT "MarketplaceOffer_currency_check"
CHECK ("currency" ~ '^[A-Z]{3}$');

ALTER TABLE "MarketplaceOffer"
ADD CONSTRAINT "MarketplaceOffer_validUntil_check"
CHECK ("validUntil" IS NULL OR "validUntil" > "createdAt");
