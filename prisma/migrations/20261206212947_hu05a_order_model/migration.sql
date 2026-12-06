-- CreateEnum
CREATE TYPE "OrderType" AS ENUM ('SERVICIO_TECNICO', 'GARANTIA_RMA');

-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('INGRESADO', 'INGRESADO_GARANTIA');

-- CreateEnum
CREATE TYPE "OrderTokenAction" AS ENUM ('GENERATED', 'REVOKED', 'REGENERATED');

-- CreateEnum
CREATE TYPE "Accessory" AS ENUM ('CHARGER_CABLE', 'BATTERY', 'CASE_BAG', 'BOX');

-- CreateEnum
CREATE TYPE "PhysicalCondition" AS ENUM ('GOOD', 'SCRATCHES', 'DENTS_CRACKS', 'MISSING_PARTS');

-- CreateTable
CREATE TABLE "orders" (
    "id" TEXT NOT NULL,
    "correlativo" SERIAL NOT NULL,
    "type" "OrderType" NOT NULL,
    "status" "OrderStatus" NOT NULL,
    "purchaseDocument" VARCHAR(100),
    "clientName" TEXT NOT NULL,
    "clientDocument" TEXT NOT NULL,
    "clientWhatsapp" TEXT NOT NULL,
    "clientEmail" TEXT,
    "equipmentName" TEXT NOT NULL,
    "equipmentBrand" TEXT,
    "equipmentModel" TEXT,
    "equipmentSerial" TEXT,
    "accessories" "Accessory"[] DEFAULT ARRAY[]::"Accessory"[],
    "accessoriesOther" TEXT,
    "physicalConditions" "PhysicalCondition"[],
    "reportedIssue" TEXT NOT NULL,
    "observations" TEXT,
    "createdById" TEXT NOT NULL,
    "trackingTokenHash" TEXT NOT NULL,
    "trackingTokenCreatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "trackingTokenRevokedAt" TIMESTAMPTZ(3),
    "trackingTokenVersion" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "order_token_audit" (
    "id" TEXT NOT NULL,
    "sequence" SERIAL NOT NULL,
    "orderId" TEXT NOT NULL,
    "action" "OrderTokenAction" NOT NULL,
    "actorId" TEXT NOT NULL,
    "tokenVersion" INTEGER NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "order_token_audit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "orders_correlativo_key" ON "orders"("correlativo");

-- CreateIndex
CREATE UNIQUE INDEX "orders_trackingTokenHash_key" ON "orders"("trackingTokenHash");

-- CreateIndex
CREATE INDEX "orders_createdAt_idx" ON "orders"("createdAt");

-- CreateIndex
CREATE INDEX "orders_type_idx" ON "orders"("type");

-- CreateIndex
CREATE INDEX "orders_status_idx" ON "orders"("status");

-- CreateIndex
CREATE INDEX "orders_createdById_idx" ON "orders"("createdById");

-- CreateIndex
CREATE UNIQUE INDEX "order_token_audit_sequence_key" ON "order_token_audit"("sequence");

-- CreateIndex
CREATE INDEX "order_token_audit_orderId_sequence_idx" ON "order_token_audit"("orderId", "sequence");

-- CreateIndex
CREATE INDEX "order_token_audit_actorId_idx" ON "order_token_audit"("actorId");

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_token_audit" ADD CONSTRAINT "order_token_audit_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_token_audit" ADD CONSTRAINT "order_token_audit_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
