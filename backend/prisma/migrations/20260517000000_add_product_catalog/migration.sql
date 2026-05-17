-- ─── Enums ────────────────────────────────────────────────────────────────────

CREATE TYPE "FILTER_TYPE"          AS ENUM ('MULTI_SELECT','SINGLE_SELECT','RANGE','BOOLEAN','COLOR_SWATCH','SIZE_SELECT');
CREATE TYPE "INPUT_TYPE"           AS ENUM ('CHECKBOX','RADIO','RANGE_SLIDER','COLOR_PICKER','TOGGLE','SELECT');
CREATE TYPE "PRODUCT_AVAILABILITY" AS ENUM ('IN_STOCK','OUT_OF_STOCK','PRE_ORDER','READY_TO_SHIP');
CREATE TYPE "PRODUCT_GENDER"       AS ENUM ('MEN','WOMEN','KIDS','UNISEX');

-- ─── Brands ──────────────────────────────────────────────────────────────────

CREATE TABLE "brands" (
    "id"          UUID        NOT NULL DEFAULT gen_random_uuid(),
    "name"        TEXT        NOT NULL,
    "slug"        TEXT        NOT NULL,
    "logo"        TEXT,
    "description" TEXT,
    "is_active"   BOOLEAN     NOT NULL DEFAULT true,
    "sort_order"  INTEGER     NOT NULL DEFAULT 0,
    "created_at"  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updated_at"  TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT "brands_pkey"     PRIMARY KEY ("id"),
    CONSTRAINT "brands_slug_key" UNIQUE ("slug")
);
CREATE INDEX "brands_is_active_idx" ON "brands"("is_active");

-- ─── Collections ──────────────────────────────────────────────────────────────

CREATE TABLE "collections" (
    "id"          UUID        NOT NULL DEFAULT gen_random_uuid(),
    "name"        TEXT        NOT NULL,
    "slug"        TEXT        NOT NULL,
    "description" TEXT,
    "image"       TEXT,
    "is_active"   BOOLEAN     NOT NULL DEFAULT true,
    "sort_order"  INTEGER     NOT NULL DEFAULT 0,
    "created_at"  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updated_at"  TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT "collections_pkey"     PRIMARY KEY ("id"),
    CONSTRAINT "collections_slug_key" UNIQUE ("slug")
);
CREATE INDEX "collections_is_active_idx" ON "collections"("is_active");

-- ─── Attributes ───────────────────────────────────────────────────────────────

CREATE TABLE "attributes" (
    "id"           UUID         NOT NULL DEFAULT gen_random_uuid(),
    "name"         TEXT         NOT NULL,
    "slug"         TEXT         NOT NULL,
    "display_name" TEXT         NOT NULL,
    "unit"         TEXT,
    "filter_type"  "FILTER_TYPE"  NOT NULL,
    "input_type"   "INPUT_TYPE"   NOT NULL,
    "is_global"    BOOLEAN      NOT NULL DEFAULT true,
    "is_filtrable" BOOLEAN      NOT NULL DEFAULT true,
    "is_required"  BOOLEAN      NOT NULL DEFAULT false,
    "sort_order"   INTEGER      NOT NULL DEFAULT 0,
    "is_active"    BOOLEAN      NOT NULL DEFAULT true,
    "created_at"   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    "updated_at"   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),

    CONSTRAINT "attributes_pkey"     PRIMARY KEY ("id"),
    CONSTRAINT "attributes_slug_key" UNIQUE ("slug")
);
CREATE INDEX "attributes_slug_idx"              ON "attributes"("slug");
CREATE INDEX "attributes_is_active_filtrable_idx" ON "attributes"("is_active","is_filtrable");

-- ─── Attribute Values ─────────────────────────────────────────────────────────

CREATE TABLE "attribute_values" (
    "id"           UUID        NOT NULL DEFAULT gen_random_uuid(),
    "attribute_id" UUID        NOT NULL,
    "value"        TEXT        NOT NULL,
    "label"        TEXT        NOT NULL,
    "slug"         TEXT        NOT NULL,
    "color_hex"    TEXT,
    "numeric_val"  DECIMAL(12,4),
    "sort_order"   INTEGER     NOT NULL DEFAULT 0,
    "is_active"    BOOLEAN     NOT NULL DEFAULT true,

    CONSTRAINT "attribute_values_pkey"               PRIMARY KEY ("id"),
    CONSTRAINT "attribute_values_attribute_slug_key" UNIQUE ("attribute_id","slug"),
    CONSTRAINT "attribute_values_attribute_id_fkey"  FOREIGN KEY ("attribute_id")
        REFERENCES "attributes"("id") ON DELETE CASCADE
);
CREATE INDEX "attribute_values_attribute_id_idx" ON "attribute_values"("attribute_id");

-- ─── Category ↔ Attribute ─────────────────────────────────────────────────────

CREATE TABLE "category_attributes" (
    "id"           UUID    NOT NULL DEFAULT gen_random_uuid(),
    "category_id"  TEXT    NOT NULL,
    "attribute_id" UUID    NOT NULL,
    "sort_order"   INTEGER NOT NULL DEFAULT 0,
    "is_required"  BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "category_attributes_pkey"                PRIMARY KEY ("id"),
    CONSTRAINT "category_attributes_cat_attr_key"        UNIQUE ("category_id","attribute_id"),
    CONSTRAINT "category_attributes_category_id_fkey"    FOREIGN KEY ("category_id")
        REFERENCES "categories"("id") ON DELETE CASCADE,
    CONSTRAINT "category_attributes_attribute_id_fkey"   FOREIGN KEY ("attribute_id")
        REFERENCES "attributes"("id") ON DELETE CASCADE
);
CREATE INDEX "category_attributes_category_id_idx" ON "category_attributes"("category_id");

-- ─── Extend products table ─────────────────────────────────────────────────────

ALTER TABLE "products"
    ADD COLUMN "slug"              TEXT,
    ADD COLUMN "sku"               TEXT,
    ADD COLUMN "description"       TEXT,
    ADD COLUMN "category_id"       TEXT,
    ADD COLUMN "brand_id"          UUID,
    ADD COLUMN "base_price"        DECIMAL(18,0),
    ADD COLUMN "sale_price"        DECIMAL(18,0),
    ADD COLUMN "cost_price"        DECIMAL(18,0),
    ADD COLUMN "currency"          TEXT NOT NULL DEFAULT 'IRR',
    ADD COLUMN "stock_quantity"    INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN "availability"      "PRODUCT_AVAILABILITY" NOT NULL DEFAULT 'IN_STOCK',
    ADD COLUMN "gender"            "PRODUCT_GENDER",
    ADD COLUMN "gold_weight"       DECIMAL(10,3),
    ADD COLUMN "total_weight"      DECIMAL(10,3),
    ADD COLUMN "stone_weight"      DECIMAL(10,3),
    ADD COLUMN "is_active"         BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN "is_featured"       BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN "is_best_seller"    BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN "is_new_arrival"    BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN "is_trending"       BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN "has_discount"      BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN "meta_title"        TEXT,
    ADD COLUMN "meta_description"  TEXT,
    ADD COLUMN "sales_count"       INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN "view_count"        INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN "sort_order"        INTEGER NOT NULL DEFAULT 0;

-- Unique constraints & FK
ALTER TABLE "products"
    ADD CONSTRAINT "products_slug_key"      UNIQUE ("slug"),
    ADD CONSTRAINT "products_sku_key"       UNIQUE ("sku"),
    ADD CONSTRAINT "products_brand_id_fkey" FOREIGN KEY ("brand_id") REFERENCES "brands"("id") ON DELETE SET NULL,
    ADD CONSTRAINT "products_cat_id_fkey"   FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE SET NULL;

-- Indexes on products
CREATE INDEX "products_category_id_idx"  ON "products"("category_id");
CREATE INDEX "products_brand_id_idx"     ON "products"("brand_id");
CREATE INDEX "products_slug_idx"         ON "products"("slug");
CREATE INDEX "products_is_active_idx"    ON "products"("is_active");
CREATE INDEX "products_availability_idx" ON "products"("availability");
CREATE INDEX "products_base_price_idx"   ON "products"("base_price");
CREATE INDEX "products_gender_idx"       ON "products"("gender");
CREATE INDEX "products_is_featured_idx"  ON "products"("is_featured");
CREATE INDEX "products_sales_count_idx"  ON "products"("sales_count");
CREATE INDEX "products_created_at_idx"   ON "products"("created_at");

-- ─── Product Attribute Values ─────────────────────────────────────────────────

CREATE TABLE "product_attribute_values" (
    "id"                 UUID    NOT NULL DEFAULT gen_random_uuid(),
    "product_id"         UUID    NOT NULL,
    "attribute_id"       UUID    NOT NULL,
    "attribute_value_id" UUID    NOT NULL,
    "custom_value"       TEXT,

    CONSTRAINT "product_attribute_values_pkey"          PRIMARY KEY ("id"),
    CONSTRAINT "product_attribute_values_unique"        UNIQUE ("product_id","attribute_value_id"),
    CONSTRAINT "product_attribute_values_product_fkey"  FOREIGN KEY ("product_id")
        REFERENCES "products"("id") ON DELETE CASCADE,
    CONSTRAINT "product_attribute_values_attr_fkey"     FOREIGN KEY ("attribute_id")
        REFERENCES "attributes"("id"),
    CONSTRAINT "product_attribute_values_val_fkey"      FOREIGN KEY ("attribute_value_id")
        REFERENCES "attribute_values"("id")
);
CREATE INDEX "product_attribute_values_product_id_idx" ON "product_attribute_values"("product_id");
CREATE INDEX "product_attribute_values_attr_id_idx"    ON "product_attribute_values"("attribute_id");
CREATE INDEX "product_attribute_values_val_id_idx"     ON "product_attribute_values"("attribute_value_id");

-- ─── Product Variants ─────────────────────────────────────────────────────────

CREATE TABLE "product_variants" (
    "id"             UUID        NOT NULL DEFAULT gen_random_uuid(),
    "product_id"     UUID        NOT NULL,
    "sku"            TEXT,
    "name"           TEXT,
    "price"          DECIMAL(18,0),
    "sale_price"     DECIMAL(18,0),
    "stock_quantity" INTEGER     NOT NULL DEFAULT 0,
    "is_active"      BOOLEAN     NOT NULL DEFAULT true,
    "created_at"     TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT "product_variants_pkey"       PRIMARY KEY ("id"),
    CONSTRAINT "product_variants_sku_key"    UNIQUE ("sku"),
    CONSTRAINT "product_variants_prod_fkey"  FOREIGN KEY ("product_id")
        REFERENCES "products"("id") ON DELETE CASCADE
);
CREATE INDEX "product_variants_product_id_idx" ON "product_variants"("product_id");

CREATE TABLE "variant_attribute_values" (
    "id"                 UUID NOT NULL DEFAULT gen_random_uuid(),
    "variant_id"         UUID NOT NULL,
    "attribute_value_id" UUID NOT NULL,

    CONSTRAINT "variant_attribute_values_pkey"        PRIMARY KEY ("id"),
    CONSTRAINT "variant_attribute_values_unique"      UNIQUE ("variant_id","attribute_value_id"),
    CONSTRAINT "variant_attribute_values_var_fkey"    FOREIGN KEY ("variant_id")
        REFERENCES "product_variants"("id") ON DELETE CASCADE,
    CONSTRAINT "variant_attribute_values_val_fkey"    FOREIGN KEY ("attribute_value_id")
        REFERENCES "attribute_values"("id")
);
CREATE INDEX "variant_attribute_values_variant_id_idx" ON "variant_attribute_values"("variant_id");

-- ─── Product ↔ Collection ─────────────────────────────────────────────────────

CREATE TABLE "product_collections" (
    "product_id"    UUID NOT NULL,
    "collection_id" UUID NOT NULL,

    CONSTRAINT "product_collections_pkey"          PRIMARY KEY ("product_id","collection_id"),
    CONSTRAINT "product_collections_product_fkey"  FOREIGN KEY ("product_id")
        REFERENCES "products"("id") ON DELETE CASCADE,
    CONSTRAINT "product_collections_coll_fkey"     FOREIGN KEY ("collection_id")
        REFERENCES "collections"("id") ON DELETE CASCADE
);
CREATE INDEX "product_collections_collection_id_idx" ON "product_collections"("collection_id");

-- ─── Tags ────────────────────────────────────────────────────────────────────

CREATE TABLE "tags" (
    "id"   UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,

    CONSTRAINT "tags_pkey"     PRIMARY KEY ("id"),
    CONSTRAINT "tags_name_key" UNIQUE ("name"),
    CONSTRAINT "tags_slug_key" UNIQUE ("slug")
);

CREATE TABLE "product_tags" (
    "product_id" UUID NOT NULL,
    "tag_id"     UUID NOT NULL,

    CONSTRAINT "product_tags_pkey"         PRIMARY KEY ("product_id","tag_id"),
    CONSTRAINT "product_tags_product_fkey" FOREIGN KEY ("product_id")
        REFERENCES "products"("id") ON DELETE CASCADE,
    CONSTRAINT "product_tags_tag_fkey"     FOREIGN KEY ("tag_id")
        REFERENCES "tags"("id") ON DELETE CASCADE
);
CREATE INDEX "product_tags_tag_id_idx" ON "product_tags"("tag_id");
