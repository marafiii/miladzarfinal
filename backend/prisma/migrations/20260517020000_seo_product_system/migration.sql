-- ─── New Enums ────────────────────────────────────────────────────────────────

CREATE TYPE "PRODUCT_CONDITION"     AS ENUM ('NEW', 'REFURBISHED');
CREATE TYPE "SITEMAP_CHANGE_FREQ"   AS ENUM ('ALWAYS','HOURLY','DAILY','WEEKLY','MONTHLY','YEARLY','NEVER');
CREATE TYPE "REVIEW_STATUS"         AS ENUM ('PENDING', 'APPROVED', 'REJECTED');
CREATE TYPE "PRODUCT_RELATION_TYPE" AS ENUM ('SIMILAR', 'COMPLEMENTARY', 'UPSELL', 'CROSS_SELL');

-- ─── Extend products table ─────────────────────────────────────────────────────

ALTER TABLE "products"
    -- Content for SEO
    ADD COLUMN "short_description"    TEXT,
    ADD COLUMN "long_description"     TEXT,
    ADD COLUMN "care_instructions"    TEXT,
    ADD COLUMN "specifications"       JSONB,

    -- Technical SEO
    ADD COLUMN "focus_keyword"        TEXT,
    ADD COLUMN "canonical_url"        TEXT,
    ADD COLUMN "og_image_url"         TEXT,
    ADD COLUMN "no_index"             BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN "sitemap_priority"     FLOAT   NOT NULL DEFAULT 0.7,
    ADD COLUMN "sitemap_change_freq"  "SITEMAP_CHANGE_FREQ" NOT NULL DEFAULT 'WEEKLY',

    -- Google Shopping / Merchant Center
    ADD COLUMN "gtin"                 TEXT,
    ADD COLUMN "condition"            "PRODUCT_CONDITION" NOT NULL DEFAULT 'NEW',

    -- Aggregate rating (denormalized)
    ADD COLUMN "rating_average"       FLOAT,
    ADD COLUMN "rating_count"         INTEGER NOT NULL DEFAULT 0;

-- Unique constraint for gtin
ALTER TABLE "products"
    ADD CONSTRAINT "products_gtin_key" UNIQUE ("gtin");

-- Indexes
CREATE INDEX "products_no_index_idx"       ON "products"("no_index");
CREATE INDEX "products_rating_average_idx" ON "products"("rating_average" DESC);
CREATE INDEX "products_updated_at_idx"     ON "products"("updated_at" DESC);

-- GIN index on JSONB specifications for fast search inside JSON
CREATE INDEX "products_specifications_gin_idx" ON "products" USING GIN ("specifications");

-- ─── Product Reviews ──────────────────────────────────────────────────────────

CREATE TABLE "product_reviews" (
    "id"               UUID          NOT NULL DEFAULT gen_random_uuid(),
    "product_id"       UUID          NOT NULL,
    "user_id"          TEXT,                              -- null = مهمان
    "author_name"      TEXT          NOT NULL,
    "author_email"     TEXT,
    "title"            TEXT,
    "body"             TEXT          NOT NULL,
    "rating"           INTEGER       NOT NULL CHECK (rating BETWEEN 1 AND 5),
    "status"           "REVIEW_STATUS" NOT NULL DEFAULT 'PENDING',
    "verified_purchase" BOOLEAN      NOT NULL DEFAULT false,
    "helpful_count"    INTEGER       NOT NULL DEFAULT 0,
    "admin_reply"      TEXT,
    "admin_replied_at" TIMESTAMPTZ,
    "created_at"       TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    "updated_at"       TIMESTAMPTZ   NOT NULL DEFAULT NOW(),

    CONSTRAINT "product_reviews_pkey"        PRIMARY KEY ("id"),
    CONSTRAINT "product_reviews_product_fkey" FOREIGN KEY ("product_id")
        REFERENCES "products"("id") ON DELETE CASCADE
);
CREATE INDEX "product_reviews_product_status_idx" ON "product_reviews"("product_id", "status");
CREATE INDEX "product_reviews_status_idx"         ON "product_reviews"("status");
CREATE INDEX "product_reviews_rating_idx"         ON "product_reviews"("rating");
CREATE INDEX "product_reviews_created_at_idx"     ON "product_reviews"("created_at" DESC);

-- Full-text search روی نقدها
CREATE INDEX "product_reviews_fts_idx" ON "product_reviews"
    USING GIN (to_tsvector('simple', coalesce("title", '') || ' ' || "body"));

-- ─── Product Questions & Answers ──────────────────────────────────────────────

CREATE TABLE "product_questions" (
    "id"           UUID          NOT NULL DEFAULT gen_random_uuid(),
    "product_id"   UUID          NOT NULL,
    "user_id"      TEXT,
    "author_name"  TEXT          NOT NULL,
    "author_email" TEXT,
    "question"     TEXT          NOT NULL,
    "answer"       TEXT,
    "answered_at"  TIMESTAMPTZ,
    "status"       "REVIEW_STATUS" NOT NULL DEFAULT 'PENDING',
    "created_at"   TIMESTAMPTZ   NOT NULL DEFAULT NOW(),

    CONSTRAINT "product_questions_pkey"        PRIMARY KEY ("id"),
    CONSTRAINT "product_questions_product_fkey" FOREIGN KEY ("product_id")
        REFERENCES "products"("id") ON DELETE CASCADE
);
CREATE INDEX "product_questions_product_status_idx" ON "product_questions"("product_id", "status");

-- ─── Product Relations ────────────────────────────────────────────────────────

CREATE TABLE "product_relations" (
    "product_id"         UUID                    NOT NULL,
    "related_product_id" UUID                    NOT NULL,
    "relation_type"      "PRODUCT_RELATION_TYPE" NOT NULL,
    "sort_order"         INTEGER                 NOT NULL DEFAULT 0,

    CONSTRAINT "product_relations_pkey"         PRIMARY KEY ("product_id", "related_product_id"),
    CONSTRAINT "product_relations_source_fkey"  FOREIGN KEY ("product_id")
        REFERENCES "products"("id") ON DELETE CASCADE,
    CONSTRAINT "product_relations_target_fkey"  FOREIGN KEY ("related_product_id")
        REFERENCES "products"("id") ON DELETE CASCADE
);
CREATE INDEX "product_relations_product_type_idx" ON "product_relations"("product_id", "relation_type");

-- ─── Function: update product rating aggregate ────────────────────────────────
-- این تابع بعد از تأیید/رد نقد، میانگین امتیاز محصول را به‌روز می‌کند

CREATE OR REPLACE FUNCTION update_product_rating()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    UPDATE products
    SET
        rating_average = (
            SELECT ROUND(AVG(rating)::numeric, 2)
            FROM product_reviews
            WHERE product_id = COALESCE(NEW.product_id, OLD.product_id)
              AND status = 'APPROVED'
        ),
        rating_count = (
            SELECT COUNT(*)
            FROM product_reviews
            WHERE product_id = COALESCE(NEW.product_id, OLD.product_id)
              AND status = 'APPROVED'
        )
    WHERE id = COALESCE(NEW.product_id, OLD.product_id);
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_update_product_rating
AFTER INSERT OR UPDATE OF status OR DELETE ON product_reviews
FOR EACH ROW EXECUTE FUNCTION update_product_rating();
