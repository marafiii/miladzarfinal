-- Rename table User → users
ALTER TABLE "User" RENAME TO "users";

-- Rename columns in users
ALTER TABLE "users" RENAME COLUMN "passwordHash" TO "password_hash";
ALTER TABLE "users" RENAME COLUMN "phoneVerifiedAt" TO "phone_verified_at";
ALTER TABLE "users" RENAME COLUMN "createdAt" TO "created_at";
ALTER TABLE "users" RENAME COLUMN "updatedAt" TO "updated_at";

-- Recreate unique indexes for users
DROP INDEX "User_username_key";
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

DROP INDEX "User_phone_key";
CREATE UNIQUE INDEX "users_phone_key" ON "users"("phone");

-- Rename table OtpVerification → otp_verifications
ALTER TABLE "OtpVerification" RENAME TO "otp_verifications";

-- Rename columns in otp_verifications
ALTER TABLE "otp_verifications" RENAME COLUMN "codeHash" TO "code_hash";
ALTER TABLE "otp_verifications" RENAME COLUMN "expiresAt" TO "expires_at";
ALTER TABLE "otp_verifications" RENAME COLUMN "consumedAt" TO "consumed_at";
ALTER TABLE "otp_verifications" RENAME COLUMN "createdAt" TO "created_at";

-- Recreate index for otp_verifications
DROP INDEX "OtpVerification_phone_purpose_idx";
CREATE INDEX "otp_verifications_phone_purpose_idx" ON "otp_verifications"("phone", "purpose");
