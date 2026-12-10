ALTER TABLE "opportunities" ADD COLUMN "auto_archive" boolean NOT NULL DEFAULT true;
ALTER TABLE "opportunities" ALTER COLUMN "deadline" DROP NOT NULL;
