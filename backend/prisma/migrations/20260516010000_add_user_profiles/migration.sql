-- CreateTable
CREATE TABLE "user_profiles" (
    "id"                      TEXT NOT NULL PRIMARY KEY,
    "user_id"                 TEXT NOT NULL,

    -- Personal info
    "first_name"              TEXT,
    "last_name"               TEXT,
    "phone"                   TEXT,
    "email"                   TEXT,
    "password_hash"           TEXT,
    "national_id"             TEXT,
    "date_of_birth"           DATETIME,
    "gender"                  TEXT,
    "avatar_url"              TEXT,

    -- Location
    "country"                 TEXT,
    "state"                   TEXT,
    "city"                    TEXT,
    "full_address"            TEXT,
    "postal_code"             TEXT,

    -- Account & authentication
    "phone_verified"          BOOLEAN NOT NULL DEFAULT false,
    "email_verified"          BOOLEAN NOT NULL DEFAULT false,
    "two_factor_enabled"      BOOLEAN NOT NULL DEFAULT false,
    "last_login_at"           DATETIME,
    "failed_login_attempts"   INTEGER NOT NULL DEFAULT 0,
    "account_status"          TEXT NOT NULL DEFAULT 'ACTIVE',

    -- KYC & identity verification
    "kyc_status"              TEXT NOT NULL DEFAULT 'NOT_SUBMITTED',
    "document_status"         TEXT NOT NULL DEFAULT 'NOT_SUBMITTED',
    "verified_at"             DATETIME,

    -- Financial & loyalty
    "wallet_balance"          DECIMAL NOT NULL DEFAULT 0,
    "total_purchase_amount"   DECIMAL NOT NULL DEFAULT 0,
    "loyalty_points"          INTEGER NOT NULL DEFAULT 0,
    "vip_level"               TEXT NOT NULL DEFAULT 'BRONZE',
    "preferred_gold_color"    TEXT,
    "preferred_gold_style"    TEXT,

    -- Preferences
    "preferred_language"      TEXT NOT NULL DEFAULT 'fa',
    "newsletter_subscribed"   BOOLEAN NOT NULL DEFAULT false,
    "notification_preferences" TEXT,

    -- Metadata
    "created_at"              DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at"              DATETIME NOT NULL,
    "deleted_at"              DATETIME,

    CONSTRAINT "user_profiles_user_id_fkey"
        FOREIGN KEY ("user_id") REFERENCES "users" ("id")
        ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex (unique)
CREATE UNIQUE INDEX "user_profiles_user_id_key"   ON "user_profiles"("user_id");
CREATE UNIQUE INDEX "user_profiles_phone_key"      ON "user_profiles"("phone");
CREATE UNIQUE INDEX "user_profiles_email_key"      ON "user_profiles"("email");
CREATE UNIQUE INDEX "user_profiles_national_id_key" ON "user_profiles"("national_id");

-- CreateIndex (lookup / filtering)
CREATE INDEX "user_profiles_phone_idx"          ON "user_profiles"("phone");
CREATE INDEX "user_profiles_email_idx"          ON "user_profiles"("email");
CREATE INDEX "user_profiles_account_status_idx" ON "user_profiles"("account_status");
CREATE INDEX "user_profiles_kyc_status_idx"     ON "user_profiles"("kyc_status");
CREATE INDEX "user_profiles_vip_level_idx"      ON "user_profiles"("vip_level");
CREATE INDEX "user_profiles_deleted_at_idx"     ON "user_profiles"("deleted_at");
