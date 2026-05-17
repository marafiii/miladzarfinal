-- Add failed_attempts column to otp_verifications for brute-force protection
ALTER TABLE "otp_verifications" ADD COLUMN "failed_attempts" INTEGER NOT NULL DEFAULT 0;
