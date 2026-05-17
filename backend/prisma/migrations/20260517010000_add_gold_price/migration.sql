-- Enums
CREATE TYPE "GOLD_PRICE_SOURCE"  AS ENUM ('API', 'MANUAL');
CREATE TYPE "PRODUCT_PRICE_TYPE" AS ENUM ('FIXED', 'DYNAMIC_GOLD');

-- Gold prices table (history of API + manual snapshots)
CREATE TABLE "gold_prices" (
    "id"               UUID        NOT NULL DEFAULT gen_random_uuid(),
    "source"           "GOLD_PRICE_SOURCE" NOT NULL,
    "price_per_gram_24k" DECIMAL(18,0) NOT NULL,
    "price_per_gram_22k" DECIMAL(18,0) NOT NULL,
    "price_per_gram_21k" DECIMAL(18,0) NOT NULL,
    "price_per_gram_18k" DECIMAL(18,0) NOT NULL,
    "currency"         TEXT        NOT NULL DEFAULT 'IRR',
    "is_active"        BOOLEAN     NOT NULL DEFAULT true,
    "note"             TEXT,
    "created_at"       TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT "gold_prices_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "gold_prices_is_active_idx"  ON "gold_prices"("is_active");
CREATE INDEX "gold_prices_created_at_idx" ON "gold_prices"("created_at" DESC);

-- Extend products with dynamic pricing columns
ALTER TABLE "products"
    ADD COLUMN "price_type"             "PRODUCT_PRICE_TYPE" NOT NULL DEFAULT 'FIXED',
    ADD COLUMN "gold_karat"             INTEGER,
    ADD COLUMN "wage_percent"           DECIMAL(6,2),
    ADD COLUMN "profit_margin_percent"  DECIMAL(6,2);
