-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "createdById" TEXT,
    "type" VARCHAR(30) NOT NULL,
    "title" VARCHAR(160) NOT NULL,
    "body" TEXT,
    "data" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NotificationRecipient" (
    "id" TEXT NOT NULL,
    "notificationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    "deliveredAt" TIMESTAMP(3),
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NotificationRecipient_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Notification_type_createdAt_idx" ON "Notification"("type", "createdAt");

-- CreateIndex
CREATE INDEX "Notification_createdById_createdAt_idx" ON "Notification"("createdById", "createdAt");

-- CreateIndex
CREATE INDEX "NotificationRecipient_userId_readAt_createdAt_idx" ON "NotificationRecipient"("userId", "readAt", "createdAt");

-- CreateIndex
CREATE INDEX "NotificationRecipient_status_createdAt_idx" ON "NotificationRecipient"("status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "NotificationRecipient_notificationId_userId_key" ON "NotificationRecipient"("notificationId", "userId");

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NotificationRecipient" ADD CONSTRAINT "NotificationRecipient_notificationId_fkey" FOREIGN KEY ("notificationId") REFERENCES "Notification"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NotificationRecipient" ADD CONSTRAINT "NotificationRecipient_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Add CHECK constraints
ALTER TABLE "Notification"
ADD CONSTRAINT "Notification_type_check"
CHECK ("type" IN ('BOOKING', 'PAYMENT', 'TRIP', 'GROUP', 'MARKETPLACE', 'REVIEW', 'VENDOR', 'ADMIN', 'SYSTEM'));

ALTER TABLE "Notification"
ADD CONSTRAINT "Notification_title_nonempty_check"
CHECK (btrim("title") <> '');

ALTER TABLE "NotificationRecipient"
ADD CONSTRAINT "NotificationRecipient_status_check"
CHECK ("status" IN ('PENDING', 'DELIVERED', 'FAILED', 'CANCELLED'));

ALTER TABLE "NotificationRecipient"
ADD CONSTRAINT "NotificationRecipient_deliveryState_check"
CHECK (
    ("status" = 'DELIVERED' AND "deliveredAt" IS NOT NULL)
    OR ("status" <> 'DELIVERED' AND "deliveredAt" IS NULL)
);

ALTER TABLE "NotificationRecipient"
ADD CONSTRAINT "NotificationRecipient_readState_check"
CHECK ("readAt" IS NULL OR "status" = 'DELIVERED');
