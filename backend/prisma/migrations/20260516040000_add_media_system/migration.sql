-- Create MEDIA_STATUS enum
CREATE TYPE "MEDIA_STATUS" AS ENUM ('PENDING', 'PROCESSING', 'READY', 'FAILED');

-- CreateTable: products (stub — to be extended by products module)
CREATE TABLE "products" (
    "id"         UUID         NOT NULL DEFAULT gen_random_uuid(),
    "name"       TEXT         NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

-- CreateTable: media
CREATE TABLE "media" (
    "id"            UUID           NOT NULL DEFAULT gen_random_uuid(),
    "disk"          TEXT           NOT NULL DEFAULT 'minio',
    "bucket"        TEXT           NOT NULL,
    "file_path"     TEXT           NOT NULL,
    "file_name"     TEXT           NOT NULL,
    "original_name" TEXT           NOT NULL,
    "mime_type"     TEXT           NOT NULL,
    "extension"     TEXT           NOT NULL,
    "size"          INTEGER        NOT NULL,
    "width"         INTEGER,
    "height"        INTEGER,
    "alt_text"      TEXT,
    "status"        "MEDIA_STATUS" NOT NULL DEFAULT 'PENDING',
    "url_original"  TEXT,
    "url_thumbnail" TEXT,
    "url_medium"    TEXT,
    "url_large"     TEXT,
    "created_at"    TIMESTAMP(3)   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at"    TIMESTAMP(3)   NOT NULL,

    CONSTRAINT "media_pkey" PRIMARY KEY ("id")
);

-- CreateTable: product_images
CREATE TABLE "product_images" (
    "id"          UUID         NOT NULL DEFAULT gen_random_uuid(),
    "product_id"  UUID         NOT NULL,
    "media_id"    UUID         NOT NULL,
    "sort_order"  INTEGER      NOT NULL DEFAULT 0,
    "is_primary"  BOOLEAN      NOT NULL DEFAULT false,
    "created_at"  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "product_images_pkey" PRIMARY KEY ("id")
);

-- Unique constraint
CREATE UNIQUE INDEX "product_images_product_id_media_id_key"
    ON "product_images"("product_id", "media_id");

-- Indexes
CREATE INDEX "media_status_idx"                ON "media"("status");
CREATE INDEX "product_images_product_id_idx"   ON "product_images"("product_id");
CREATE INDEX "product_images_media_id_idx"     ON "product_images"("media_id");
CREATE INDEX "product_images_sort_order_idx"   ON "product_images"("sort_order");

-- Foreign keys
ALTER TABLE "product_images"
    ADD CONSTRAINT "product_images_product_id_fkey"
    FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "product_images"
    ADD CONSTRAINT "product_images_media_id_fkey"
    FOREIGN KEY ("media_id") REFERENCES "media"("id") ON DELETE CASCADE ON UPDATE CASCADE;
