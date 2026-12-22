-- DropForeignKey
ALTER TABLE "issues" DROP CONSTRAINT "issues_departmentId_fkey";

-- AlterTable
ALTER TABLE "issues" ALTER COLUMN "departmentId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "issues" ADD CONSTRAINT "issues_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;
