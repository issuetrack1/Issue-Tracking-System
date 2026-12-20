/*
  Warnings:

  - The values [RETURNED,FORWARDED_TO_MANAGER,UNDER_DEVELOPMENT,RETURNED_FOR_CORRECTION,COMPLETED] on the enum `IssueStatus` will be removed. If these variants are still used in the database, this will fail.
  - The values [ICSMIS_USER,CUSTOMER_TEAM,COMMISSIONER] on the enum `UserRole` will be removed. If these variants are still used in the database, this will fail.

*/
-- CreateEnum
CREATE TYPE "TestingOutcome" AS ENUM ('PASSED', 'FAILED', 'PARTIALLY_PASSED', 'REQUIRES_FURTHER_TESTING');

-- CreateEnum
CREATE TYPE "EscalationLevel" AS ENUM ('LEVEL_1', 'LEVEL_2', 'LEVEL_3');

-- CreateEnum
CREATE TYPE "IssueCategoryEnum" AS ENUM ('BUG_TECHNICAL_ERROR', 'FUNCTIONAL_ISSUE', 'DATA_ISSUE', 'ACCESS_ISSUE', 'INTEGRATION_ISSUE', 'PERFORMANCE_ISSUE', 'ENHANCEMENT_REQUEST', 'NEW_FEATURE_REQUEST', 'CONFIGURATION_ISSUE', 'SECURITY_ISSUE');

-- CreateEnum
CREATE TYPE "AssignmentStatus" AS ENUM ('PENDING', 'ACCEPTED', 'DECLINED', 'IN_PROGRESS', 'COMPLETED', 'REASSIGNED');

-- CreateEnum
CREATE TYPE "InvestigationStatus" AS ENUM ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED', 'ON_HOLD');

-- CreateEnum
CREATE TYPE "ImplementationStatus" AS ENUM ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED', 'DEPLOYED');

-- CreateEnum
CREATE TYPE "TestingStatus" AS ENUM ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED', 'FAILED');

-- CreateEnum
CREATE TYPE "VerificationStatus" AS ENUM ('PENDING', 'IN_PROGRESS', 'VERIFIED', 'REJECTED', 'NEEDS_CORRECTION');

-- AlterEnum
BEGIN;
CREATE TYPE "IssueStatus_new" AS ENUM ('DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'CLARIFICATION_REQUESTED', 'APPROVED', 'REJECTED', 'ASSIGNED', 'UNDER_INVESTIGATION', 'INVESTIGATION_COMPLETED', 'UNDER_IMPLEMENTATION', 'IMPLEMENTATION_COMPLETED', 'UNDER_TESTING', 'TESTING_COMPLETED', 'UNDER_VERIFICATION', 'VERIFIED', 'CLOSED', 'REOPENED');
ALTER TABLE "issues" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "issues" ALTER COLUMN "status" TYPE "IssueStatus_new" USING ("status"::text::"IssueStatus_new");
ALTER TABLE "issue_status_history" ALTER COLUMN "fromStatus" TYPE "IssueStatus_new" USING ("fromStatus"::text::"IssueStatus_new");
ALTER TABLE "issue_status_history" ALTER COLUMN "toStatus" TYPE "IssueStatus_new" USING ("toStatus"::text::"IssueStatus_new");
ALTER TYPE "IssueStatus" RENAME TO "IssueStatus_old";
ALTER TYPE "IssueStatus_new" RENAME TO "IssueStatus";
DROP TYPE "IssueStatus_old";
ALTER TABLE "issues" ALTER COLUMN "status" SET DEFAULT 'SUBMITTED';
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "UserRole_new" AS ENUM ('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER', 'DEVELOPER_TEAM', 'INSTITUTION_USER', 'INSTITUTION_HEAD');
ALTER TYPE "UserRole" RENAME TO "UserRole_old";
ALTER TYPE "UserRole_new" RENAME TO "UserRole";
DROP TYPE "UserRole_old";
COMMIT;

-- AlterTable
ALTER TABLE "issues" ADD COLUMN     "categoryId" TEXT,
ADD COLUMN     "draftSavedAt" TIMESTAMP(3),
ADD COLUMN     "isDraft" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "slaDeadline" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "issue_assignments" (
    "id" TEXT NOT NULL,
    "issueId" TEXT NOT NULL,
    "assignedToId" TEXT NOT NULL,
    "assignedById" TEXT NOT NULL,
    "teamName" TEXT,
    "status" "AssignmentStatus" NOT NULL DEFAULT 'PENDING',
    "deadline" TIMESTAMP(3),
    "expectedDeliverables" TEXT,
    "acceptanceNotes" TEXT,
    "rejectionReason" TEXT,
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "acceptedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "issue_assignments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "issue_investigations" (
    "id" TEXT NOT NULL,
    "issueId" TEXT NOT NULL,
    "investigatorId" TEXT NOT NULL,
    "status" "InvestigationStatus" NOT NULL DEFAULT 'NOT_STARTED',
    "rootCause" TEXT,
    "findings" TEXT,
    "affectedModules" TEXT,
    "proposedSolution" TEXT,
    "requiredResources" TEXT,
    "estimatedCompletion" TIMESTAMP(3),
    "investigationReport" TEXT,
    "evidence" TEXT,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "issue_investigations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "issue_resolutions" (
    "id" TEXT NOT NULL,
    "issueId" TEXT NOT NULL,
    "resolvedById" TEXT NOT NULL,
    "status" "ImplementationStatus" NOT NULL DEFAULT 'NOT_STARTED',
    "solutionDescription" TEXT,
    "implementationNotes" TEXT,
    "implementationDate" TIMESTAMP(3),
    "releaseReference" TEXT,
    "deploymentNotes" TEXT,
    "businessJustification" TEXT,
    "technicalFeasibility" TEXT,
    "estimatedEffort" TEXT,
    "dependencies" TEXT,
    "risks" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "issue_resolutions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "issue_testing" (
    "id" TEXT NOT NULL,
    "issueId" TEXT NOT NULL,
    "testedById" TEXT NOT NULL,
    "status" "TestingStatus" NOT NULL DEFAULT 'NOT_STARTED',
    "testDate" TIMESTAMP(3),
    "testCases" TEXT,
    "expectedResult" TEXT,
    "actualResult" TEXT,
    "outcome" "TestingOutcome",
    "failureDescription" TEXT,
    "testingEvidence" TEXT,
    "remarks" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "issue_testing_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "issue_escalations" (
    "id" TEXT NOT NULL,
    "issueId" TEXT NOT NULL,
    "escalatedById" TEXT NOT NULL,
    "escalatedToId" TEXT,
    "level" "EscalationLevel" NOT NULL,
    "reason" TEXT NOT NULL,
    "actionTaken" TEXT,
    "resolvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "issue_escalations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "issue_categories" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "issue_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "system_settings" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "description" TEXT,
    "category" TEXT,
    "isPublic" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "system_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "report_history" (
    "id" TEXT NOT NULL,
    "reportName" TEXT NOT NULL,
    "reportType" TEXT NOT NULL,
    "parameters" JSONB,
    "filePath" TEXT,
    "generatedById" TEXT NOT NULL,
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3),
    "downloadCount" INTEGER NOT NULL DEFAULT 0,
    "lastDownloadedAt" TIMESTAMP(3),

    CONSTRAINT "report_history_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "issue_assignments_issueId_idx" ON "issue_assignments"("issueId");

-- CreateIndex
CREATE INDEX "issue_assignments_assignedToId_idx" ON "issue_assignments"("assignedToId");

-- CreateIndex
CREATE INDEX "issue_assignments_status_idx" ON "issue_assignments"("status");

-- CreateIndex
CREATE INDEX "issue_investigations_issueId_idx" ON "issue_investigations"("issueId");

-- CreateIndex
CREATE INDEX "issue_investigations_investigatorId_idx" ON "issue_investigations"("investigatorId");

-- CreateIndex
CREATE INDEX "issue_investigations_status_idx" ON "issue_investigations"("status");

-- CreateIndex
CREATE INDEX "issue_resolutions_issueId_idx" ON "issue_resolutions"("issueId");

-- CreateIndex
CREATE INDEX "issue_resolutions_resolvedById_idx" ON "issue_resolutions"("resolvedById");

-- CreateIndex
CREATE INDEX "issue_resolutions_status_idx" ON "issue_resolutions"("status");

-- CreateIndex
CREATE INDEX "issue_testing_issueId_idx" ON "issue_testing"("issueId");

-- CreateIndex
CREATE INDEX "issue_testing_testedById_idx" ON "issue_testing"("testedById");

-- CreateIndex
CREATE INDEX "issue_testing_status_idx" ON "issue_testing"("status");

-- CreateIndex
CREATE INDEX "issue_escalations_issueId_idx" ON "issue_escalations"("issueId");

-- CreateIndex
CREATE INDEX "issue_escalations_escalatedById_idx" ON "issue_escalations"("escalatedById");

-- CreateIndex
CREATE INDEX "issue_escalations_level_idx" ON "issue_escalations"("level");

-- CreateIndex
CREATE UNIQUE INDEX "issue_categories_name_key" ON "issue_categories"("name");

-- CreateIndex
CREATE UNIQUE INDEX "system_settings_key_key" ON "system_settings"("key");

-- CreateIndex
CREATE INDEX "report_history_generatedById_idx" ON "report_history"("generatedById");

-- CreateIndex
CREATE INDEX "report_history_generatedAt_idx" ON "report_history"("generatedAt");

-- CreateIndex
CREATE INDEX "issues_categoryId_idx" ON "issues"("categoryId");

-- AddForeignKey
ALTER TABLE "issues" ADD CONSTRAINT "issues_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "issue_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "issue_assignments" ADD CONSTRAINT "issue_assignments_issueId_fkey" FOREIGN KEY ("issueId") REFERENCES "issues"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "issue_assignments" ADD CONSTRAINT "issue_assignments_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "issue_assignments" ADD CONSTRAINT "issue_assignments_assignedById_fkey" FOREIGN KEY ("assignedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "issue_investigations" ADD CONSTRAINT "issue_investigations_issueId_fkey" FOREIGN KEY ("issueId") REFERENCES "issues"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "issue_investigations" ADD CONSTRAINT "issue_investigations_investigatorId_fkey" FOREIGN KEY ("investigatorId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "issue_resolutions" ADD CONSTRAINT "issue_resolutions_issueId_fkey" FOREIGN KEY ("issueId") REFERENCES "issues"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "issue_resolutions" ADD CONSTRAINT "issue_resolutions_resolvedById_fkey" FOREIGN KEY ("resolvedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "issue_testing" ADD CONSTRAINT "issue_testing_issueId_fkey" FOREIGN KEY ("issueId") REFERENCES "issues"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "issue_testing" ADD CONSTRAINT "issue_testing_testedById_fkey" FOREIGN KEY ("testedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "issue_escalations" ADD CONSTRAINT "issue_escalations_issueId_fkey" FOREIGN KEY ("issueId") REFERENCES "issues"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "issue_escalations" ADD CONSTRAINT "issue_escalations_escalatedById_fkey" FOREIGN KEY ("escalatedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "issue_escalations" ADD CONSTRAINT "issue_escalations_escalatedToId_fkey" FOREIGN KEY ("escalatedToId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "report_history" ADD CONSTRAINT "report_history_generatedById_fkey" FOREIGN KEY ("generatedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
