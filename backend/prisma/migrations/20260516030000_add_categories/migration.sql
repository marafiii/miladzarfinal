-- CreateTable
CREATE TABLE "categories" (
    "id"          TEXT    NOT NULL PRIMARY KEY,
    "name"        TEXT    NOT NULL,
    "slug"        TEXT    NOT NULL,
    "parent_id"   TEXT,
    "image"       TEXT,
    "description" TEXT,
    "sort_order"  INTEGER NOT NULL DEFAULT 0,
    "is_active"   BOOLEAN NOT NULL DEFAULT true,
    "created_at"  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at"  DATETIME NOT NULL,

    CONSTRAINT "categories_parent_id_fkey"
        FOREIGN KEY ("parent_id") REFERENCES "categories" ("id")
        ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "categories_slug_key"      ON "categories"("slug");
CREATE INDEX "categories_parent_id_idx"        ON "categories"("parent_id");
CREATE INDEX "categories_is_active_idx"        ON "categories"("is_active");
CREATE INDEX "categories_sort_order_idx"       ON "categories"("sort_order");
