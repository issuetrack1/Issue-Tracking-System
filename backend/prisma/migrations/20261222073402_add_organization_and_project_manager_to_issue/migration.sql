-- AlterTable
ALTER TABLE "issues" ADD COLUMN     "organizationName" TEXT,
ADD COLUMN     "projectManagerId" TEXT;

-- AddForeignKey
ALTER TABLE "issues" ADD CONSTRAINT "issues_projectManagerId_fkey" FOREIGN KEY ("projectManagerId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
