-- DropIndex
DROP INDEX "Booking_vendorListingId_idx";

-- AlterTable
ALTER TABLE "Booking" ADD COLUMN     "cancellationReason" TEXT,
ADD COLUMN     "cancelledAt" TIMESTAMP(3),
ADD COLUMN     "completedAt" TIMESTAMP(3),
ADD COLUMN     "confirmedAt" TIMESTAMP(3),
ADD COLUMN     "currency" CHAR(3) NOT NULL DEFAULT 'LKR',
ADD COLUMN     "expiresAt" TIMESTAMP(3),
ADD COLUMN     "guestCount" SMALLINT NOT NULL DEFAULT 1,
ADD COLUMN     "quotedAmount" DECIMAL(12,2),
ADD COLUMN     "rejectedAt" TIMESTAMP(3),
ADD COLUMN     "rejectionReason" TEXT,
ADD COLUMN     "specialRequests" TEXT,
ADD COLUMN     "status" VARCHAR(20) NOT NULL DEFAULT 'PENDING',
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateTable
CREATE TABLE "BookingStatusHistory" (
    "id" TEXT NOT NULL,
    "bookingId" TEXT NOT NULL,
    "fromStatus" VARCHAR(20),
    "toStatus" VARCHAR(20) NOT NULL,
    "changedById" TEXT,
    "note" VARCHAR(500),
    "changedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BookingStatusHistory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "BookingStatusHistory_bookingId_changedAt_idx" ON "BookingStatusHistory"("bookingId", "changedAt");

-- CreateIndex
CREATE INDEX "BookingStatusHistory_changedById_idx" ON "BookingStatusHistory"("changedById");

-- CreateIndex
CREATE INDEX "Booking_userId_status_idx" ON "Booking"("userId", "status");

-- CreateIndex
CREATE INDEX "Booking_tripId_idx" ON "Booking"("tripId");

-- CreateIndex
CREATE INDEX "Booking_vendorListingId_status_idx" ON "Booking"("vendorListingId", "status");

-- CreateIndex
CREATE INDEX "Booking_status_createdAt_idx" ON "Booking"("status", "createdAt");

-- AddForeignKey
ALTER TABLE "BookingStatusHistory" ADD CONSTRAINT "BookingStatusHistory_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BookingStatusHistory" ADD CONSTRAINT "BookingStatusHistory_changedById_fkey" FOREIGN KEY ("changedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Add CHECK constraints

ALTER TABLE "Booking"
ADD CONSTRAINT "Booking_guestCount_check"
CHECK ("guestCount" >= 1);

ALTER TABLE "Booking"
ADD CONSTRAINT "Booking_quotedAmount_check"
CHECK ("quotedAmount" IS NULL OR "quotedAmount" >= 0);

ALTER TABLE "Booking"
ADD CONSTRAINT "Booking_status_check"
CHECK (
    "status" IN (
        'PENDING',
        'CONFIRMED',
        'REJECTED',
        'CANCELLED',
        'COMPLETED',
        'EXPIRED'
    )
);

ALTER TABLE "BookingStatusHistory"
ADD CONSTRAINT "BookingStatusHistory_fromStatus_check"
CHECK (
    "fromStatus" IS NULL OR
    "fromStatus" IN (
        'PENDING',
        'CONFIRMED',
        'REJECTED',
        'CANCELLED',
        'COMPLETED',
        'EXPIRED'
    )
);

ALTER TABLE "BookingStatusHistory"
ADD CONSTRAINT "BookingStatusHistory_toStatus_check"
CHECK (
    "toStatus" IN (
        'PENDING',
        'CONFIRMED',
        'REJECTED',
        'CANCELLED',
        'COMPLETED',
        'EXPIRED'
    )
);