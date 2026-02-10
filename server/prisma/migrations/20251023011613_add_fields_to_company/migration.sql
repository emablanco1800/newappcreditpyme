/*
  Warnings:

  - A unique constraint covering the columns `[businessEmail]` on the table `User` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Company" ADD COLUMN     "address" TEXT,
ADD COLUMN     "city" TEXT,
ADD COLUMN     "country" TEXT,
ADD COLUMN     "industry" TEXT,
ADD COLUMN     "postalCode" TEXT,
ADD COLUMN     "province" TEXT;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "businessEmail" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "User_businessEmail_key" ON "User"("businessEmail");
