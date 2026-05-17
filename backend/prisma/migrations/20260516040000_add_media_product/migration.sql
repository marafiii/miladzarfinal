-- CreateEnum
CREATE TYPE "MEDIA_STATUS" AS ENUM ('PENDING', 'PROCESSING', 'READY', 'FAILED');

-- CreateTable: media
CREATE TABLE "media" (
    "id"            UUID        NOT NULL DEFAULT gen_random_uuid(),
    "disk"          TEXT        NOT NULL DEFAULT 'minio',
    "bucket"        TEXT        NOT NULL,
    "file_path"     TEXT        NOT NULL,
    "file_name"     TEXT        NOT NULL,
    "original_name" TEXT        NOT NULL,
    "mime_type"     TEXT        NOT NULL,
    "extension"     TEXT        NOT NULL,
    "size"          INTEGER     NOT NULL,
    "width"         INTEGER,
    "height"        INTEGER,
    "alt_text"      TEXT,
    "status"        "MEDIA_STATUS" NOT NULL DEFAULT 'PENDING',
    "url_original"  TEXT,
    "url_thumbnail" TEXT,
    "url_medium"    TEXT,
    "url_large"     TEXT,
    "created_at"    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updated_at"    TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT "media_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "media_status_idx" ON "media"("status");

-- CreateTable: products (placeholder — expanded when products module is built)
CREATE TABLE "products" (
    "id"         UUID        NOT NULL DEFAULT gen_random_uuid(),
    "name"       TEXT        NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

-- CreateTable: product_images
CREATE TABLE "product_images" (
    "id"         UUID        NOT NULL DEFAULT gen_random_uuid(),
    "product_id" UUID        NOT NULL,
    "media_id"   UUID        NOT NULL,
    "sort_order" INTEGER     NOT NULL DEFAULT 0,
    "is_primary" BOOLEAN     NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT "product_images_pkey"              PRIMARY KEY ("id"),
    CONSTRAINT "product_images_product_id_fkey"   FOREIGN KEY ("product_id") REFERENCES "products"("id")  ON DELETE CASCADE,
    CONSTRAINT "product_images_media_id_fkey"     FOREIGN KEY ("media_id")   REFERENCES "media"("id")     ON DELETE CASCADE,
    CONSTRAINT "product_images_product_media_key" UNIQUE ("product_id", "media_id")
);

CREATE INDEX "product_images_product_id_idx" ON "product_images"("product_id");
CREATE INDEX "product_images_media_id_idx"   ON "product_images"("media_id");
CREATE INDEX "product_images_sort_order_idx" ON "product_images"("sort_order");
