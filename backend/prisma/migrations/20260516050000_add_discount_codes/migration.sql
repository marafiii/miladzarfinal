-- CreateEnum
CREATE TYPE "DISCOUNT_TYPE"  AS ENUM ('PERCENTAGE');
CREATE TYPE "DISCOUNT_SCOPE" AS ENUM ('GENERAL', 'USER_SPECIFIC');

-- CreateTable: discount_codes
CREATE TABLE "discount_codes" (
    "id"               UUID            NOT NULL DEFAULT gen_random_uuid(),
    "code"             TEXT            NOT NULL,
    "type"             "DISCOUNT_TYPE"  NOT NULL DEFAULT 'PERCENTAGE',
    "value"            DECIMAL(5,2)    NOT NULL,
    "scope"            "DISCOUNT_SCOPE" NOT NULL DEFAULT 'GENERAL',
    "user_id"          UUID,
    "max_uses"         INTEGER,
    "used_count"       INTEGER         NOT NULL DEFAULT 0,
    "is_auto_generated" BOOLEAN        NOT NULL DEFAULT false,
    "is_active"        BOOLEAN         NOT NULL DEFAULT true,
    "starts_at"        TIMESTAMPTZ,
    "expires_at"       TIMESTAMPTZ,
    "description"      TEXT,
    "created_at"       TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    "updated_at"       TIMESTAMPTZ     NOT NULL DEFAULT NOW(),

    CONSTRAINT "discount_codes_pkey"     PRIMARY KEY ("id"),
    CONSTRAINT "discount_codes_code_key" UNIQUE ("code")
);

CREATE INDEX "discount_codes_code_idx"       ON "discount_codes"("code");
CREATE INDEX "discount_codes_is_active_idx"  ON "discount_codes"("is_active");
CREATE INDEX "discount_codes_scope_idx"      ON "discount_codes"("scope");
CREATE INDEX "discount_codes_user_id_idx"    ON "discount_codes"("user_id");
CREATE INDEX "discount_codes_expires_at_idx" ON "discount_codes"("expires_at");

-- CreateTable: discount_code_uses
CREATE TABLE "discount_code_uses" (
    "id"               UUID        NOT NULL DEFAULT gen_random_uuid(),
    "discount_code_id" UUID        NOT NULL,
    "user_id"          UUID        NOT NULL,
    "used_at"          TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT "discount_code_uses_pkey"               PRIMARY KEY ("id"),
    CONSTRAINT "discount_code_uses_discount_code_fkey" FOREIGN KEY ("discount_code_id")
        REFERENCES "discount_codes"("id") ON DELETE CASCADE,
    CONSTRAINT "discount_code_uses_unique_per_user"    UNIQUE ("discount_code_id", "user_id")
);

CREATE INDEX "discount_code_uses_user_id_idx" ON "discount_code_uses"("user_id");
