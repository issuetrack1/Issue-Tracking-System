-- AlterTable
ALTER TABLE "users" ADD COLUMN     "systemId" TEXT;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_systemId_fkey" FOREIGN KEY ("systemId") REFERENCES "icsmis_modules"("id") ON DELETE SET NULL ON UPDATE CASCADE;
