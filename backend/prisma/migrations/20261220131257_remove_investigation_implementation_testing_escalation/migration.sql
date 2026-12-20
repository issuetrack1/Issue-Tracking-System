/*
  Warnings:

  - The values [UNDER_INVESTIGATION,INVESTIGATION_COMPLETED,IMPLEMENTATION_COMPLETED,UNDER_TESTING,TESTING_COMPLETED] on the enum `IssueStatus` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the `issue_escalations` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `issue_investigations` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `issue_resolutions` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `issue_testing` table. If the table is not empty, all the data it contains will be lost.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "IssueStatus_new" AS ENUM ('DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'CLARIFICATION_REQUESTED', 'APPROVED', 'REJECTED', 'ASSIGNED', 'UNDER_IMPLEMENTATION', 'UNDER_VERIFICATION', 'VERIFIED', 'CLOSED', 'REOPENED');
ALTER TABLE "issues" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "issues" ALTER COLUMN "status" TYPE "IssueStatus_new" USING ("status"::text::"IssueStatus_new");
ALTER TABLE "issue_status_history" ALTER COLUMN "fromStatus" TYPE "IssueStatus_new" USING ("fromStatus"::text::"IssueStatus_new");
ALTER TABLE "issue_status_history" ALTER COLUMN "toStatus" TYPE "IssueStatus_new" USING ("toStatus"::text::"IssueStatus_new");
ALTER TYPE "IssueStatus" RENAME TO "IssueStatus_old";
ALTER TYPE "IssueStatus_new" RENAME TO "IssueStatus";
DROP TYPE "IssueStatus_old";
ALTER TABLE "issues" ALTER COLUMN "status" SET DEFAULT 'SUBMITTED';
COMMIT;

-- DropForeignKey
ALTER TABLE "issue_escalations" DROP CONSTRAINT "issue_escalations_escalatedById_fkey";

-- DropForeignKey
ALTER TABLE "issue_escalations" DROP CONSTRAINT "issue_escalations_escalatedToId_fkey";

-- DropForeignKey
ALTER TABLE "issue_escalations" DROP CONSTRAINT "issue_escalations_issueId_fkey";

-- DropForeignKey
ALTER TABLE "issue_investigations" DROP CONSTRAINT "issue_investigations_investigatorId_fkey";

-- DropForeignKey
ALTER TABLE "issue_investigations" DROP CONSTRAINT "issue_investigations_issueId_fkey";

-- DropForeignKey
ALTER TABLE "issue_resolutions" DROP CONSTRAINT "issue_resolutions_issueId_fkey";

-- DropForeignKey
ALTER TABLE "issue_resolutions" DROP CONSTRAINT "issue_resolutions_resolvedById_fkey";

-- DropForeignKey
ALTER TABLE "issue_testing" DROP CONSTRAINT "issue_testing_issueId_fkey";

-- DropForeignKey
ALTER TABLE "issue_testing" DROP CONSTRAINT "issue_testing_testedById_fkey";

-- DropTable
DROP TABLE "issue_escalations";

-- DropTable
DROP TABLE "issue_investigations";

-- DropTable
DROP TABLE "issue_resolutions";

-- DropTable
DROP TABLE "issue_testing";

-- DropEnum
DROP TYPE "EscalationLevel";

-- DropEnum
DROP TYPE "ImplementationStatus";

-- DropEnum
DROP TYPE "InvestigationStatus";

-- DropEnum
DROP TYPE "TestingOutcome";

-- DropEnum
DROP TYPE "TestingStatus";
