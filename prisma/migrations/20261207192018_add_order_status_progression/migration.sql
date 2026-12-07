-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.

ALTER TYPE "OrderStatus" ADD VALUE 'EN_DIAGNOSTICO';
ALTER TYPE "OrderStatus" ADD VALUE 'EN_REPARACION';
ALTER TYPE "OrderStatus" ADD VALUE 'LISTO_PARA_ENTREGA';
ALTER TYPE "OrderStatus" ADD VALUE 'ENTREGADO';
ALTER TYPE "OrderStatus" ADD VALUE 'EVALUACION_GARANTIA';
ALTER TYPE "OrderStatus" ADD VALUE 'ENVIADO_A_STA';
ALTER TYPE "OrderStatus" ADD VALUE 'LISTO_ENTREGA_GARANTIA';

-- AlterTable: fecha del estado actual. Las órdenes existentes conservan su
-- fecha de ingreso como fecha inicial del estado.
ALTER TABLE "orders" ADD COLUMN "statusUpdatedAt" TIMESTAMPTZ(3);
UPDATE "orders"
SET "statusUpdatedAt" = "createdAt"
WHERE "statusUpdatedAt" IS NULL;
ALTER TABLE "orders" ALTER COLUMN "statusUpdatedAt" SET DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "orders" ALTER COLUMN "statusUpdatedAt" SET NOT NULL;
