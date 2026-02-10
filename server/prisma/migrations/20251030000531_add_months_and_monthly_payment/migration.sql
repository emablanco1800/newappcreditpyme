-- AlterTable
ALTER TABLE "CreditApplication" ADD COLUMN     "monthlyPayment" DOUBLE PRECISION,
ADD COLUMN     "months" INTEGER,
ALTER COLUMN "amount" DROP NOT NULL;
