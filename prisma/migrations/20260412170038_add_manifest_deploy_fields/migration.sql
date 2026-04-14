-- AlterTable
ALTER TABLE "clients" ADD COLUMN     "deployStatus" TEXT NOT NULL DEFAULT 'not_deployed',
ADD COLUMN     "deployedAt" TIMESTAMP(3),
ADD COLUMN     "manifestFields" JSONB,
ADD COLUMN     "rawManifests" JSONB;
