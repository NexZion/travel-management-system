/*
  Warnings:

  - A unique constraint covering the columns `[id,userId,currency]` on the table `Booking` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateTable
CREATE TABLE "PaymentMethod" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "provider" VARCHAR(60) NOT NULL,
    "type" VARCHAR(30) NOT NULL,
    "tokenReference" VARCHAR(255) NOT NULL,
    "brand" VARCHAR(40),
    "lastFour" CHAR(4),
    "expiryMonth" SMALLINT,
    "expiryYear" SMALLINT,
    "status" VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PaymentMethod_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Payment" (
    "id" TEXT NOT NULL,
    "bookingId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "paymentMethodId" TEXT,
    "provider" VARCHAR(60) NOT NULL,
    "providerReference" VARCHAR(255),
    "idempotencyKey" VARCHAR(255),
    "amount" DECIMAL(12,2) NOT NULL,
    "currency" CHAR(3) NOT NULL,
    "status" VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Payment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PaymentTransaction" (
    "id" TEXT NOT NULL,
    "paymentId" TEXT NOT NULL,
    "type" VARCHAR(20) NOT NULL,
    "status" VARCHAR(20) NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "providerReference" VARCHAR(255),
    "idempotencyKey" VARCHAR(255),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "PaymentTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Refund" (
    "id" TEXT NOT NULL,
    "paymentId" TEXT NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    "reason" VARCHAR(500),
    "providerReference" VARCHAR(255),
    "requestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "processedAt" TIMESTAMP(3),

    CONSTRAINT "Refund_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PaymentMethod_userId_status_idx" ON "PaymentMethod"("userId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "PaymentMethod_id_userId_key" ON "PaymentMethod"("id", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "PaymentMethod_userId_provider_tokenReference_key" ON "PaymentMethod"("userId", "provider", "tokenReference");

-- CreateIndex
CREATE INDEX "Payment_bookingId_userId_currency_createdAt_idx" ON "Payment"("bookingId", "userId", "currency", "createdAt");

-- CreateIndex
CREATE INDEX "Payment_paymentMethodId_userId_idx" ON "Payment"("paymentMethodId", "userId");

-- CreateIndex
CREATE INDEX "Payment_status_createdAt_idx" ON "Payment"("status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Payment_provider_providerReference_key" ON "Payment"("provider", "providerReference");

-- CreateIndex
CREATE UNIQUE INDEX "Payment_provider_idempotencyKey_key" ON "Payment"("provider", "idempotencyKey");

-- CreateIndex
CREATE INDEX "PaymentTransaction_paymentId_createdAt_idx" ON "PaymentTransaction"("paymentId", "createdAt");

-- CreateIndex
CREATE INDEX "PaymentTransaction_status_createdAt_idx" ON "PaymentTransaction"("status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "PaymentTransaction_paymentId_providerReference_key" ON "PaymentTransaction"("paymentId", "providerReference");

-- CreateIndex
CREATE UNIQUE INDEX "PaymentTransaction_paymentId_idempotencyKey_key" ON "PaymentTransaction"("paymentId", "idempotencyKey");

-- CreateIndex
CREATE INDEX "Refund_paymentId_status_idx" ON "Refund"("paymentId", "status");

-- CreateIndex
CREATE INDEX "Refund_status_requestedAt_idx" ON "Refund"("status", "requestedAt");

-- CreateIndex
CREATE UNIQUE INDEX "Refund_paymentId_providerReference_key" ON "Refund"("paymentId", "providerReference");

-- CreateIndex
CREATE UNIQUE INDEX "Booking_id_userId_currency_key" ON "Booking"("id", "userId", "currency");

-- AddForeignKey
ALTER TABLE "PaymentMethod" ADD CONSTRAINT "PaymentMethod_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_bookingId_userId_currency_fkey" FOREIGN KEY ("bookingId", "userId", "currency") REFERENCES "Booking"("id", "userId", "currency") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_paymentMethodId_userId_fkey" FOREIGN KEY ("paymentMethodId", "userId") REFERENCES "PaymentMethod"("id", "userId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaymentTransaction" ADD CONSTRAINT "PaymentTransaction_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "Payment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Refund" ADD CONSTRAINT "Refund_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "Payment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "PaymentMethod"
ADD CONSTRAINT "PaymentMethod_provider_nonempty_check"
CHECK (btrim("provider") <> '');

ALTER TABLE "PaymentMethod"
ADD CONSTRAINT "PaymentMethod_type_check"
CHECK ("type" IN ('CARD', 'BANK_ACCOUNT', 'WALLET', 'OTHER'));

ALTER TABLE "PaymentMethod"
ADD CONSTRAINT "PaymentMethod_tokenReference_nonempty_check"
CHECK (btrim("tokenReference") <> '');

ALTER TABLE "PaymentMethod"
ADD CONSTRAINT "PaymentMethod_status_check"
CHECK ("status" IN ('ACTIVE', 'INACTIVE', 'EXPIRED', 'REVOKED'));

ALTER TABLE "PaymentMethod"
ADD CONSTRAINT "PaymentMethod_lastFour_check"
CHECK ("lastFour" IS NULL OR "lastFour" ~ '^[0-9]{4}$');

ALTER TABLE "PaymentMethod"
ADD CONSTRAINT "PaymentMethod_expiry_check"
CHECK (
    ("expiryMonth" IS NULL AND "expiryYear" IS NULL)
    OR (
        "expiryMonth" IS NOT NULL
        AND "expiryYear" IS NOT NULL
        AND
        "expiryMonth" BETWEEN 1 AND 12
        AND "expiryYear" >= 2000
    )
);

CREATE UNIQUE INDEX "PaymentMethod_one_active_default_key"
ON "PaymentMethod" ("userId")
WHERE "isDefault" = true AND "status" = 'ACTIVE';

ALTER TABLE "Payment"
ADD CONSTRAINT "Payment_provider_nonempty_check"
CHECK (btrim("provider") <> '');

ALTER TABLE "Payment"
ADD CONSTRAINT "Payment_providerReference_nonempty_check"
CHECK ("providerReference" IS NULL OR btrim("providerReference") <> '');

ALTER TABLE "Payment"
ADD CONSTRAINT "Payment_idempotencyKey_nonempty_check"
CHECK ("idempotencyKey" IS NULL OR btrim("idempotencyKey") <> '');

ALTER TABLE "Payment"
ADD CONSTRAINT "Payment_amount_check"
CHECK ("amount" > 0);

ALTER TABLE "Payment"
ADD CONSTRAINT "Payment_currency_check"
CHECK ("currency" ~ '^[A-Z]{3}$');

ALTER TABLE "Payment"
ADD CONSTRAINT "Payment_status_check"
CHECK (
    "status" IN (
        'PENDING',
        'REQUIRES_ACTION',
        'AUTHORIZED',
        'SUCCEEDED',
        'FAILED',
        'CANCELLED',
        'PARTIALLY_REFUNDED',
        'REFUNDED'
    )
);

ALTER TABLE "PaymentTransaction"
ADD CONSTRAINT "PaymentTransaction_type_check"
CHECK ("type" IN ('AUTHORIZATION', 'CAPTURE', 'VOID', 'REFUND', 'ADJUSTMENT'));

ALTER TABLE "PaymentTransaction"
ADD CONSTRAINT "PaymentTransaction_status_check"
CHECK ("status" IN ('PENDING', 'PROCESSING', 'SUCCEEDED', 'FAILED'));

ALTER TABLE "PaymentTransaction"
ADD CONSTRAINT "PaymentTransaction_amount_check"
CHECK ("amount" > 0);

ALTER TABLE "PaymentTransaction"
ADD CONSTRAINT "PaymentTransaction_providerReference_nonempty_check"
CHECK ("providerReference" IS NULL OR btrim("providerReference") <> '');

ALTER TABLE "PaymentTransaction"
ADD CONSTRAINT "PaymentTransaction_idempotencyKey_nonempty_check"
CHECK ("idempotencyKey" IS NULL OR btrim("idempotencyKey") <> '');

ALTER TABLE "Refund"
ADD CONSTRAINT "Refund_status_check"
CHECK ("status" IN ('PENDING', 'PROCESSING', 'SUCCEEDED', 'FAILED', 'CANCELLED'));

ALTER TABLE "Refund"
ADD CONSTRAINT "Refund_amount_check"
CHECK ("amount" > 0);

ALTER TABLE "Refund"
ADD CONSTRAINT "Refund_providerReference_nonempty_check"
CHECK ("providerReference" IS NULL OR btrim("providerReference") <> '');

CREATE OR REPLACE FUNCTION public.enforce_refund_amount_limit()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
    v_payment_amount numeric(12, 2);
    v_reserved_amount numeric;
BEGIN
    SELECT p."amount"
    INTO v_payment_amount
    FROM public."Payment" p
    WHERE p."id" = NEW."paymentId"
    FOR UPDATE;

    SELECT COALESCE(SUM(r."amount"), 0)
    INTO v_reserved_amount
    FROM public."Refund" r
    WHERE r."paymentId" = NEW."paymentId"
      AND r."status" IN ('PENDING', 'PROCESSING', 'SUCCEEDED')
      AND r."id" <> NEW."id";

    IF NEW."status" IN ('PENDING', 'PROCESSING', 'SUCCEEDED') THEN
        v_reserved_amount := v_reserved_amount + NEW."amount";
    END IF;

    IF v_reserved_amount > v_payment_amount THEN
        RAISE EXCEPTION 'Active refunds cannot exceed the payment amount'
            USING ERRCODE = 'check_violation';
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER "Refund_amount_limit_trg"
BEFORE INSERT OR UPDATE OF "paymentId", "amount", "status"
ON public."Refund"
FOR EACH ROW
EXECUTE FUNCTION public.enforce_refund_amount_limit();

CREATE OR REPLACE FUNCTION public.enforce_payment_refund_ceiling()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
    v_reserved_amount numeric;
BEGIN
    SELECT COALESCE(SUM(r."amount"), 0)
    INTO v_reserved_amount
    FROM public."Refund" r
    WHERE r."paymentId" = NEW."id"
      AND r."status" IN ('PENDING', 'PROCESSING', 'SUCCEEDED');

    IF v_reserved_amount > NEW."amount" THEN
        RAISE EXCEPTION 'Payment amount cannot be lower than its active refunds'
            USING ERRCODE = 'check_violation';
    END IF;

    RETURN NEW;
END;
$$;

CREATE TRIGGER "Payment_refund_ceiling_trg"
BEFORE UPDATE OF "amount"
ON public."Payment"
FOR EACH ROW
EXECUTE FUNCTION public.enforce_payment_refund_ceiling();