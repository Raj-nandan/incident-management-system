-- CreateEnum
CREATE TYPE "IncidentStatus" AS ENUM ('OPEN', 'INVESTIGATING', 'RESOLVED', 'CLOSED');

-- CreateEnum
CREATE TYPE "Severity" AS ENUM ('P0', 'P1', 'P2', 'P3');

-- CreateEnum
CREATE TYPE "RootCauseCategory" AS ENUM ('INFRASTRUCTURE', 'CODE_BUG', 'CONFIGURATION', 'DEPENDENCY_FAILURE', 'CAPACITY', 'SECURITY', 'UNKNOWN');

-- CreateTable
CREATE TABLE "Incident" (
    "id" TEXT NOT NULL,
    "componentId" TEXT NOT NULL,
    "status" "IncidentStatus" NOT NULL DEFAULT 'OPEN',
    "severity" "Severity" NOT NULL DEFAULT 'P2',
    "title" TEXT NOT NULL,
    "description" TEXT,
    "mttr" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "closedAt" TIMESTAMP(3),

    CONSTRAINT "Incident_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RcaRecord" (
    "id" TEXT NOT NULL,
    "incidentId" TEXT NOT NULL,
    "startTime" TIMESTAMP(3) NOT NULL,
    "endTime" TIMESTAMP(3) NOT NULL,
    "rootCauseCategory" "RootCauseCategory" NOT NULL,
    "fixApplied" TEXT NOT NULL,
    "preventionSteps" TEXT NOT NULL,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RcaRecord_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Incident_componentId_idx" ON "Incident"("componentId");

-- CreateIndex
CREATE INDEX "Incident_status_idx" ON "Incident"("status");

-- CreateIndex
CREATE INDEX "Incident_severity_idx" ON "Incident"("severity");

-- CreateIndex
CREATE UNIQUE INDEX "RcaRecord_incidentId_key" ON "RcaRecord"("incidentId");

-- CreateIndex
CREATE INDEX "RcaRecord_incidentId_idx" ON "RcaRecord"("incidentId");

-- AddForeignKey
ALTER TABLE "RcaRecord" ADD CONSTRAINT "RcaRecord_incidentId_fkey" FOREIGN KEY ("incidentId") REFERENCES "Incident"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
