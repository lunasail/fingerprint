-- AlterTable
ALTER TABLE "Fingerprint" ADD COLUMN     "smartSignals" JSONB,
ADD COLUMN     "suspectScore" DOUBLE PRECISION;
