-- CreateTable
CREATE TABLE "UserStatusHistory" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "previousStatus" "UserStatus",
    "newStatus" "UserStatus" NOT NULL,
    "changedById" TEXT,
    "reason" VARCHAR(500),
    "changedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserStatusHistory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReviewModerationHistory" (
    "id" TEXT NOT NULL,
    "reviewId" TEXT NOT NULL,
    "moderatorId" TEXT,
    "previousStatus" VARCHAR(20),
    "newStatus" VARCHAR(20) NOT NULL,
    "reason" VARCHAR(500),
    "changedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ReviewModerationHistory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "UserStatusHistory_userId_changedAt_idx" ON "UserStatusHistory"("userId", "changedAt");

-- CreateIndex
CREATE INDEX "UserStatusHistory_changedById_changedAt_idx" ON "UserStatusHistory"("changedById", "changedAt");

-- CreateIndex
CREATE INDEX "ReviewModerationHistory_reviewId_changedAt_idx" ON "ReviewModerationHistory"("reviewId", "changedAt");

-- CreateIndex
CREATE INDEX "ReviewModerationHistory_moderatorId_changedAt_idx" ON "ReviewModerationHistory"("moderatorId", "changedAt");

-- CreateIndex
CREATE INDEX "AuditLog_userId_createdAt_idx" ON "AuditLog"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "VendorStatusHistory_vendorId_changedAt_idx" ON "VendorStatusHistory"("vendorId", "changedAt");

-- CreateIndex
CREATE INDEX "VendorStatusHistory_changedBy_changedAt_idx" ON "VendorStatusHistory"("changedBy", "changedAt");

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserStatusHistory" ADD CONSTRAINT "UserStatusHistory_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserStatusHistory" ADD CONSTRAINT "UserStatusHistory_changedById_fkey" FOREIGN KEY ("changedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReviewModerationHistory" ADD CONSTRAINT "ReviewModerationHistory_reviewId_fkey" FOREIGN KEY ("reviewId") REFERENCES "VendorReview"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReviewModerationHistory" ADD CONSTRAINT "ReviewModerationHistory_moderatorId_fkey" FOREIGN KEY ("moderatorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VendorStatusHistory" ADD CONSTRAINT "VendorStatusHistory_changedBy_fkey" FOREIGN KEY ("changedBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Add CHECK constraints
ALTER TABLE "AuditLog"
ADD CONSTRAINT "AuditLog_action_nonempty_check"
CHECK (btrim("action") <> '');

ALTER TABLE "ReviewModerationHistory"
ADD CONSTRAINT "ReviewModerationHistory_previousStatus_check"
CHECK (
    "previousStatus" IS NULL
    OR "previousStatus" IN ('PENDING', 'APPROVED', 'REJECTED', 'HIDDEN')
);

ALTER TABLE "ReviewModerationHistory"
ADD CONSTRAINT "ReviewModerationHistory_newStatus_check"
CHECK ("newStatus" IN ('PENDING', 'APPROVED', 'REJECTED', 'HIDDEN'));
