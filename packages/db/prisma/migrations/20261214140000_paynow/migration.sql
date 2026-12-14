-- CreateEnum
CREATE TYPE "PaynowPaymentStatus" AS ENUM ('PENDING', 'PAID', 'FAILED', 'CANCELLED');

-- CreateTable
CREATE TABLE "paynow_payments" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "reference" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "currency" TEXT NOT NULL,
    "method" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "pollUrl" TEXT NOT NULL,
    "paynowReference" TEXT,
    "status" "PaynowPaymentStatus" NOT NULL DEFAULT 'PENDING',
    "failureReason" TEXT,
    "lastPolledAt" TIMESTAMP(3),
    "paidAt" TIMESTAMP(3),
    "paymentLinkId" TEXT NOT NULL,

    CONSTRAINT "paynow_payments_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "paynow_payments_reference_key" ON "paynow_payments"("reference");

-- CreateIndex
CREATE INDEX "paynow_payments_status_createdAt_idx" ON "paynow_payments"("status", "createdAt");

-- CreateIndex
CREATE INDEX "paynow_payments_paymentLinkId_idx" ON "paynow_payments"("paymentLinkId");

-- AddForeignKey
ALTER TABLE "paynow_payments" ADD CONSTRAINT "paynow_payments_paymentLinkId_fkey" FOREIGN KEY ("paymentLinkId") REFERENCES "payment_links"("id") ON DELETE CASCADE ON UPDATE CASCADE;
