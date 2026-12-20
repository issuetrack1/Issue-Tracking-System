/*
  Warnings:

  - You are about to drop the column `externalData` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `externalId` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `externalSource` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `isExternal` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `lastSyncedAt` on the `users` table. All the data in the column will be lost.
  - Made the column `password` on table `users` required. This step will fail if there are existing NULL values in that column.

*/
-- DropIndex
DROP INDEX "users_externalId_key";

-- AlterTable
ALTER TABLE "users" DROP COLUMN "externalData",
DROP COLUMN "externalId",
DROP COLUMN "externalSource",
DROP COLUMN "isExternal",
DROP COLUMN "lastSyncedAt",
ALTER COLUMN "password" SET NOT NULL;
