-- AlterTable
ALTER TABLE "VendorReview" ADD COLUMN     "bookingId" TEXT,
ADD COLUMN     "moderatedAt" TIMESTAMP(3),
ADD COLUMN     "moderationReason" VARCHAR(500),
ADD COLUMN     "moderationStatus" VARCHAR(20) NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "title" VARCHAR(120),
ADD COLUMN     "tripId" TEXT,
ALTER COLUMN "comment" SET DATA TYPE VARCHAR(2000);

-- CreateTable
CREATE TABLE "ReviewReport" (
    "id" TEXT NOT NULL,
    "reviewId" TEXT NOT NULL,
    "reporterId" TEXT NOT NULL,
    "resolverId" TEXT,
    "reason" VARCHAR(500) NOT NULL,
    "details" VARCHAR(2000),
    "status" VARCHAR(20) NOT NULL DEFAULT 'OPEN',
    "resolutionNote" VARCHAR(500),
    "resolvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ReviewReport_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ReviewReport_status_createdAt_idx" ON "ReviewReport"("status", "createdAt");

-- CreateIndex
CREATE INDEX "ReviewReport_reporterId_idx" ON "ReviewReport"("reporterId");

-- CreateIndex
CREATE INDEX "ReviewReport_resolverId_idx" ON "ReviewReport"("resolverId");

-- CreateIndex
CREATE UNIQUE INDEX "ReviewReport_reviewId_reporterId_key" ON "ReviewReport"("reviewId", "reporterId");

-- CreateIndex
CREATE INDEX "VendorReview_vendorId_moderationStatus_createdAt_idx" ON "VendorReview"("vendorId", "moderationStatus", "createdAt");

-- CreateIndex
CREATE INDEX "VendorReview_tripId_moderationStatus_idx" ON "VendorReview"("tripId", "moderationStatus");

-- CreateIndex
CREATE INDEX "VendorReview_bookingId_idx" ON "VendorReview"("bookingId");

-- CreateIndex
CREATE INDEX "VendorReview_userId_createdAt_idx" ON "VendorReview"("userId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "VendorReview_bookingId_userId_key" ON "VendorReview"("bookingId", "userId");

-- AddForeignKey
ALTER TABLE "VendorReview" ADD CONSTRAINT "VendorReview_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VendorReview" ADD CONSTRAINT "VendorReview_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReviewReport" ADD CONSTRAINT "ReviewReport_reviewId_fkey" FOREIGN KEY ("reviewId") REFERENCES "VendorReview"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReviewReport" ADD CONSTRAINT "ReviewReport_reporterId_fkey" FOREIGN KEY ("reporterId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReviewReport" ADD CONSTRAINT "ReviewReport_resolverId_fkey" FOREIGN KEY ("resolverId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Add CHECK constraints
ALTER TABLE "VendorReview"
ADD CONSTRAINT "VendorReview_rating_check"
CHECK ("rating" BETWEEN 1 AND 5);

ALTER TABLE "VendorReview"
ADD CONSTRAINT "VendorReview_moderationStatus_check"
CHECK ("moderationStatus" IN ('PENDING', 'APPROVED', 'REJECTED', 'HIDDEN'));

ALTER TABLE "ReviewReport"
ADD CONSTRAINT "ReviewReport_reason_nonempty_check"
CHECK (btrim("reason") <> '');

ALTER TABLE "ReviewReport"
ADD CONSTRAINT "ReviewReport_status_check"
CHECK ("status" IN ('OPEN', 'UNDER_REVIEW', 'RESOLVED', 'DISMISSED'));
