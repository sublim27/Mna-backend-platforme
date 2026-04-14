-- CreateEnum
CREATE TYPE "ContractStatus" AS ENUM ('trial', 'active', 'suspended', 'churned');

-- CreateTable
CREATE TABLE "clients" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "shortName" TEXT NOT NULL,
    "industry" TEXT NOT NULL,
    "color" TEXT NOT NULL DEFAULT '#1AABBA',
    "contactName" TEXT NOT NULL,
    "contactEmail" TEXT NOT NULL,
    "contactPhone" TEXT,
    "contractStatus" "ContractStatus" NOT NULL DEFAULT 'trial',
    "contractStart" TIMESTAMP(3) NOT NULL,
    "contractEnd" TIMESTAMP(3),
    "kafkaTopic" TEXT NOT NULL,
    "opensearchIndex" TEXT NOT NULL,
    "vpnCidr" TEXT NOT NULL,
    "fluentbitConfig" JSONB NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "clients_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "clients_slug_key" ON "clients"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "clients_kafkaTopic_key" ON "clients"("kafkaTopic");

-- CreateIndex
CREATE UNIQUE INDEX "clients_opensearchIndex_key" ON "clients"("opensearchIndex");

-- CreateIndex
CREATE INDEX "clients_contractStatus_idx" ON "clients"("contractStatus");

-- CreateIndex
CREATE INDEX "clients_isActive_idx" ON "clients"("isActive");

-- AddForeignKey
ALTER TABLE "alerts" ADD CONSTRAINT "alerts_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "clients"("slug") ON DELETE RESTRICT ON UPDATE CASCADE;
