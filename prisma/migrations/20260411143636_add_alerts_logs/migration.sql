-- CreateEnum
CREATE TYPE "AlertStatus" AS ENUM ('new', 'investigating', 'resolved', 'false_positive');

-- CreateEnum
CREATE TYPE "Severity" AS ENUM ('critical', 'high', 'medium', 'low', 'info');

-- CreateEnum
CREATE TYPE "SourceType" AS ENUM ('firewall', 'endpoint', 'auth', 'ids', 'waf', 'email', 'cloud');

-- CreateEnum
CREATE TYPE "CorrelationType" AS ENUM ('trigger', 'context', 'related');

-- CreateTable
CREATE TABLE "alerts" (
    "id" TEXT NOT NULL,
    "wazuhTimestamp" TEXT NOT NULL,
    "@timestamp" TIMESTAMP(3) NOT NULL,
    "ruleId" TEXT NOT NULL,
    "ruleLevel" INTEGER NOT NULL,
    "ruleDescription" TEXT NOT NULL,
    "ruleGroups" TEXT[],
    "ruleFiredtimes" INTEGER NOT NULL,
    "ruleMail" BOOLEAN NOT NULL,
    "severity" "Severity" NOT NULL,
    "sourceType" "SourceType" NOT NULL,
    "mitreTechniqueId" TEXT,
    "mitreTactic" TEXT,
    "mitreTechnique" TEXT,
    "compliancePciDss" TEXT[],
    "complianceGdpr" TEXT[],
    "complianceNist80053" TEXT[],
    "complianceHipaa" TEXT[],
    "complianceTsc" TEXT[],
    "agentId" TEXT NOT NULL,
    "agentName" TEXT NOT NULL,
    "agentIp" TEXT NOT NULL,
    "managerName" TEXT NOT NULL,
    "decoderName" TEXT NOT NULL,
    "decoderParent" TEXT,
    "predecoderProgramName" TEXT,
    "predecoderTimestamp" TEXT,
    "predecoderHostname" TEXT,
    "srcIp" TEXT,
    "srcPort" TEXT,
    "dstIp" TEXT,
    "dstPort" TEXT,
    "geoCountryName" TEXT,
    "geoCountryIsoCode" TEXT,
    "geoCityName" TEXT,
    "geoRegionName" TEXT,
    "geoLat" DOUBLE PRECISION,
    "geoLon" DOUBLE PRECISION,
    "location" TEXT NOT NULL,
    "fullLog" TEXT NOT NULL,
    "data" JSONB NOT NULL,
    "clientId" TEXT NOT NULL,
    "status" "AlertStatus" NOT NULL DEFAULT 'new',
    "assignee" TEXT,
    "notes" TEXT NOT NULL DEFAULT '',
    "escalated" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "alerts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "logs" (
    "id" TEXT NOT NULL,
    "wazuhTimestamp" TEXT NOT NULL,
    "@timestamp" TIMESTAMP(3) NOT NULL,
    "alertId" TEXT NOT NULL,
    "correlationType" "CorrelationType" NOT NULL,
    "ruleId" TEXT NOT NULL,
    "ruleLevel" INTEGER NOT NULL,
    "ruleDescription" TEXT NOT NULL,
    "ruleGroups" TEXT[],
    "ruleFiredtimes" INTEGER NOT NULL,
    "ruleMail" BOOLEAN NOT NULL,
    "agentId" TEXT NOT NULL,
    "agentName" TEXT NOT NULL,
    "agentIp" TEXT NOT NULL,
    "managerName" TEXT NOT NULL,
    "decoderName" TEXT NOT NULL,
    "decoderParent" TEXT,
    "predecoderProgramName" TEXT,
    "predecoderTimestamp" TEXT,
    "predecoderHostname" TEXT,
    "srcIp" TEXT,
    "location" TEXT NOT NULL,
    "fullLog" TEXT NOT NULL,
    "data" JSONB NOT NULL,

    CONSTRAINT "logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "alerts_clientId_idx" ON "alerts"("clientId");

-- CreateIndex
CREATE INDEX "alerts_status_idx" ON "alerts"("status");

-- CreateIndex
CREATE INDEX "alerts_severity_idx" ON "alerts"("severity");

-- CreateIndex
CREATE INDEX "alerts_sourceType_idx" ON "alerts"("sourceType");

-- CreateIndex
CREATE INDEX "alerts_@timestamp_idx" ON "alerts"("@timestamp");

-- CreateIndex
CREATE INDEX "alerts_ruleLevel_idx" ON "alerts"("ruleLevel");

-- CreateIndex
CREATE INDEX "alerts_srcIp_idx" ON "alerts"("srcIp");

-- CreateIndex
CREATE INDEX "alerts_agentId_idx" ON "alerts"("agentId");

-- CreateIndex
CREATE INDEX "alerts_clientId_status_idx" ON "alerts"("clientId", "status");

-- CreateIndex
CREATE INDEX "alerts_clientId_severity_idx" ON "alerts"("clientId", "severity");

-- CreateIndex
CREATE INDEX "logs_alertId_idx" ON "logs"("alertId");

-- CreateIndex
CREATE INDEX "logs_correlationType_idx" ON "logs"("correlationType");

-- CreateIndex
CREATE INDEX "logs_@timestamp_idx" ON "logs"("@timestamp");

-- CreateIndex
CREATE INDEX "logs_agentId_idx" ON "logs"("agentId");

-- CreateIndex
CREATE INDEX "logs_srcIp_idx" ON "logs"("srcIp");

-- CreateIndex
CREATE INDEX "logs_alertId_correlationType_idx" ON "logs"("alertId", "correlationType");

-- AddForeignKey
ALTER TABLE "logs" ADD CONSTRAINT "logs_alertId_fkey" FOREIGN KEY ("alertId") REFERENCES "alerts"("id") ON DELETE CASCADE ON UPDATE CASCADE;
