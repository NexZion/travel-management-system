-- CreateTable
CREATE TABLE "TripParticipant" (
    "id" TEXT NOT NULL,
    "tripId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "role" VARCHAR(20) NOT NULL DEFAULT 'VIEWER',
    "status" VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "leftAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TripParticipant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TripInvitation" (
    "id" TEXT NOT NULL,
    "tripId" TEXT NOT NULL,
    "invitedById" TEXT NOT NULL,
    "inviteeEmail" VARCHAR(320) NOT NULL,
    "role" VARCHAR(20) NOT NULL DEFAULT 'VIEWER',
    "status" VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    "expiresAt" TIMESTAMP(3),
    "respondedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TripInvitation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TripParticipant_tripId_status_idx" ON "TripParticipant"("tripId", "status");

-- CreateIndex
CREATE INDEX "TripParticipant_userId_status_idx" ON "TripParticipant"("userId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "TripParticipant_tripId_userId_key" ON "TripParticipant"("tripId", "userId");

-- CreateIndex
CREATE INDEX "TripInvitation_tripId_status_createdAt_idx" ON "TripInvitation"("tripId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "TripInvitation_invitedById_idx" ON "TripInvitation"("invitedById");

-- AddForeignKey
ALTER TABLE "TripParticipant" ADD CONSTRAINT "TripParticipant_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripParticipant" ADD CONSTRAINT "TripParticipant_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripInvitation" ADD CONSTRAINT "TripInvitation_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripInvitation" ADD CONSTRAINT "TripInvitation_invitedById_fkey" FOREIGN KEY ("invitedById") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Add CHECK constraints
ALTER TABLE "TripParticipant"
ADD CONSTRAINT "TripParticipant_role_check"
CHECK ("role" IN ('EDITOR', 'VIEWER'));

ALTER TABLE "TripParticipant"
ADD CONSTRAINT "TripParticipant_status_check"
CHECK ("status" IN ('ACTIVE', 'LEFT', 'REMOVED'));

ALTER TABLE "TripParticipant"
ADD CONSTRAINT "TripParticipant_leftAt_check"
CHECK (
    ("status" = 'ACTIVE' AND "leftAt" IS NULL)
    OR ("status" IN ('LEFT', 'REMOVED') AND "leftAt" IS NOT NULL)
);

ALTER TABLE "TripInvitation"
ADD CONSTRAINT "TripInvitation_role_check"
CHECK ("role" IN ('EDITOR', 'VIEWER'));

ALTER TABLE "TripInvitation"
ADD CONSTRAINT "TripInvitation_status_check"
CHECK ("status" IN ('PENDING', 'ACCEPTED', 'DECLINED', 'REVOKED', 'EXPIRED'));

ALTER TABLE "TripInvitation"
ADD CONSTRAINT "TripInvitation_inviteeEmail_nonempty_check"
CHECK (btrim("inviteeEmail") <> '');

ALTER TABLE "TripInvitation"
ADD CONSTRAINT "TripInvitation_expiry_check"
CHECK ("expiresAt" IS NULL OR "expiresAt" > "createdAt");

CREATE UNIQUE INDEX "TripInvitation_pending_tripId_inviteeEmail_key"
ON "TripInvitation" ("tripId", lower("inviteeEmail"))
WHERE "status" = 'PENDING';
