import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/prisma/prisma.service.js';
import type {
  AttributeFacet,
  FacetValue,
  FilterFacetsResult,
  PriceRange,
  ProductFilterInput,
  ProductListResult,
  ProductSummary,
} from '../../application/types/product-filter.types.js';

/** ORDER BY map — translates sort string to Prisma orderBy */
const SORT_MAP: Record<string, object[]> = {
  newest:     [{ createdAt: 'desc' }],
  oldest:     [{ createdAt: 'asc' }],
  price_asc:  [{ basePrice: 'asc' }],
  price_desc: [{ basePrice: 'desc' }],
  bestseller: [{ salesCount: 'desc' }],
  trending:   [{ viewCount: 'desc' }],
  featured:   [{ isFeatured: 'desc' }, { salesCount: 'desc' }],
};

@Injectable()
export class FilterQueryBuilderService {
  constructor(private readonly prisma: PrismaService) {}

  // ──────────────────────────────────────────────────────────────────────────
  // PUBLIC: build WHERE and fetch products
  // ──────────────────────────────────────────────────────────────────────────

  async listProducts(filter: ProductFilterInput): Promise<ProductListResult> {
    const limit  = Math.min(filter.limit  ?? 24, 100);
    const offset = filter.offset ?? 0;
    const where  = await this.buildWhere(filter);
    const orderBy = SORT_MAP[filter.sortBy ?? 'newest'] ?? SORT_MAP['newest'];

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where,
        orderBy,
        take:  limit,
        skip:  offset,
        include: {
          category:   { select: { id: true, name: true, slug: true } },
          brand:      { select: { id: true, name: true, slug: true } },
          images:     { where: { isPrimary: true }, include: { media: true }, take: 1 },
          attributes: {
            include: {
              attribute:      { select: { slug: true } },
              attributeValue: { select: { slug: true, label: true, colorHex: true } },
            },
          },
        },
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      items:  rows.map((r) => this.mapSummary(r)),
      total,
      limit,
      offset,
    };
  }

  // ──────────────────────────────────────────────────────────────────────────
  // PUBLIC: faceted filter aggregation (raw SQL for performance)
  // ──────────────────────────────────────────────────────────────────────────

  async getFacets(filter: ProductFilterInput): Promise<FilterFacetsResult> {
    const where = await this.buildWhere(filter);

    // Get matching product IDs first (limited to avoid giant IN clauses)
    const matchingIds = await this.prisma.product.findMany({
      where,
      select: { id: true },
      take: 10_000,
    });
    const ids = matchingIds.map((p) => p.id);

    if (ids.length === 0) {
      return { attributes: [], priceRange: null, weightRange: null, brands: [], collections: [] };
    }

    // ── Attribute facets ─────────────────────────────────────────────────────
    const attrFacetRows = await this.prisma.$queryRaw<
      {
        attr_id: string; attr_slug: string; display_name: string;
        filter_type: string; input_type: string; unit: string | null;
        val_id: string; val_slug: string; val_label: string;
        color_hex: string | null; sort_order: number; val_sort: number;
        cnt: bigint;
      }[]
    >`
      SELECT
        a.id           AS attr_id,
        a.slug         AS attr_slug,
        a.display_name,
        a.filter_type,
        a.input_type,
        a.unit,
        av.id          AS val_id,
        av.slug        AS val_slug,
        av.label       AS val_label,
        av.color_hex,
        a.sort_order,
        av.sort_order  AS val_sort,
        COUNT(DISTINCT pav.product_id) AS cnt
      FROM attributes a
      JOIN attribute_values av  ON av.attribute_id = a.id AND av.is_active = true
      JOIN product_attribute_values pav ON pav.attribute_value_id = av.id
      WHERE a.is_active = true
        AND a.is_filtrable = true
        AND pav.product_id = ANY(${ids}::uuid[])
      GROUP BY a.id, a.slug, a.display_name, a.filter_type, a.input_type, a.unit,
               av.id, av.slug, av.label, av.color_hex, a.sort_order, av.sort_order
      HAVING COUNT(DISTINCT pav.product_id) > 0
      ORDER BY a.sort_order, a.id, av.sort_order
    `;

    // Group by attribute
    const attrMap = new Map<string, AttributeFacet>();
    for (const row of attrFacetRows) {
      if (!attrMap.has(row.attr_id)) {
        attrMap.set(row.attr_id, {
          id:          row.attr_id,
          slug:        row.attr_slug,
          displayName: row.display_name,
          filterType:  row.filter_type,
          inputType:   row.input_type,
          unit:        row.unit,
          values:      [],
        });
      }
      attrMap.get(row.attr_id)!.values.push({
        id:       row.val_id,
        slug:     row.val_slug,
        label:    row.val_label,
        colorHex: row.color_hex,
        count:    Number(row.cnt),
      });
    }

    // ── Price range ──────────────────────────────────────────────────────────
    const priceAgg = await this.prisma.product.aggregate({
      where: { id: { in: ids }, basePrice: { not: null } },
      _min: { basePrice: true },
      _max: { basePrice: true },
    });
    const priceRange: PriceRange | null =
      priceAgg._min.basePrice && priceAgg._max.basePrice
        ? { min: Number(priceAgg._min.basePrice), max: Number(priceAgg._max.basePrice) }
        : null;

    // ── Weight range ─────────────────────────────────────────────────────────
    const weightAgg = await this.prisma.product.aggregate({
      where: { id: { in: ids }, goldWeight: { not: null } },
      _min: { goldWeight: true },
      _max: { goldWeight: true },
    });
    const weightRange: PriceRange | null =
      weightAgg._min.goldWeight && weightAgg._max.goldWeight
        ? { min: Number(weightAgg._min.goldWeight), max: Number(weightAgg._max.goldWeight) }
        : null;

    // ── Brand facets ─────────────────────────────────────────────────────────
    const brandRows = await this.prisma.$queryRaw<{ id: string; slug: string; name: string; cnt: bigint }[]>`
      SELECT b.id, b.slug, b.name, COUNT(DISTINCT p.id) AS cnt
      FROM brands b
      JOIN products p ON p.brand_id = b.id
      WHERE p.id = ANY(${ids}::uuid[])
      GROUP BY b.id, b.slug, b.name
      ORDER BY cnt DESC
    `;
    const brands: FacetValue[] = brandRows.map((r) => ({
      id: r.id, slug: r.slug, label: r.name, colorHex: null, count: Number(r.cnt),
    }));

    // ── Collection facets ────────────────────────────────────────────────────
    const collRows = await this.prisma.$queryRaw<{ id: string; slug: string; name: string; cnt: bigint }[]>`
      SELECT c.id, c.slug, c.name, COUNT(DISTINCT pc.product_id) AS cnt
      FROM collections c
      JOIN product_collections pc ON pc.collection_id = c.id
      WHERE pc.product_id = ANY(${ids}::uuid[])
      GROUP BY c.id, c.slug, c.name
      ORDER BY cnt DESC
    `;
    const collections: FacetValue[] = collRows.map((r) => ({
      id: r.id, slug: r.slug, label: r.name, colorHex: null, count: Number(r.cnt),
    }));

    return {
      attributes:  [...attrMap.values()],
      priceRange,
      weightRange,
      brands,
      collections,
    };
  }

  // ──────────────────────────────────────────────────────────────────────────
  // PRIVATE: build Prisma WHERE clause from filter input
  // ──────────────────────────────────────────────────────────────────────────

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private async buildWhere(filter: ProductFilterInput): Promise<any> {
    const where: Record<string, unknown> = { isActive: true };

    // ─── Category (include all descendants) ───────────────────────────────────
    if (filter.categorySlug) {
      const categoryIds = await this.getCategoryWithDescendants(filter.categorySlug);
      where.categoryId = { in: categoryIds };
    }

    // ─── Dynamic attribute filters ────────────────────────────────────────────
    // AND between different attributes, OR within same attribute values
    if (filter.attrs && Object.keys(filter.attrs).length > 0) {
      where.AND = Object.entries(filter.attrs).map(([attrSlug, valueSlugs]) => ({
        attributes: {
          some: {
            attribute:      { slug: attrSlug },
            attributeValue: { slug: { in: valueSlugs } },
          },
        },
      }));
    }

    // ─── Price range ──────────────────────────────────────────────────────────
    if (filter.priceMin !== undefined || filter.priceMax !== undefined) {
      where.basePrice = {
        ...(filter.priceMin !== undefined ? { gte: filter.priceMin } : {}),
        ...(filter.priceMax !== undefined ? { lte: filter.priceMax } : {}),
      };
    }

    // ─── Gold weight ──────────────────────────────────────────────────────────
    if (filter.goldWeightMin !== undefined || filter.goldWeightMax !== undefined) {
      where.goldWeight = {
        ...(filter.goldWeightMin !== undefined ? { gte: filter.goldWeightMin } : {}),
        ...(filter.goldWeightMax !== undefined ? { lte: filter.goldWeightMax } : {}),
      };
    }

    // ─── Gender ───────────────────────────────────────────────────────────────
    if (filter.gender?.length) {
      where.gender = { in: filter.gender as ('MEN' | 'WOMEN' | 'KIDS' | 'UNISEX')[] };
    }

    // ─── Availability ─────────────────────────────────────────────────────────
    if (filter.availability?.length) {
      where.availability = {
        in: filter.availability as ('IN_STOCK' | 'OUT_OF_STOCK' | 'PRE_ORDER' | 'READY_TO_SHIP')[],
      };
    }

    // ─── Boolean flags ────────────────────────────────────────────────────────
    if (filter.isFeatured !== undefined)   where.isFeatured   = filter.isFeatured;
    if (filter.isBestSeller !== undefined)  where.isBestSeller = filter.isBestSeller;
    if (filter.isNewArrival !== undefined)  where.isNewArrival = filter.isNewArrival;
    if (filter.isTrending !== undefined)    where.isTrending   = filter.isTrending;
    if (filter.hasDiscount !== undefined)   where.hasDiscount  = filter.hasDiscount;

    // ─── Brand filter ─────────────────────────────────────────────────────────
    if (filter.brandSlug?.length) {
      where.brand = { slug: { in: filter.brandSlug } };
    }

    // ─── Collection filter ────────────────────────────────────────────────────
    if (filter.collectionSlug?.length) {
      where.collections = {
        some: { collection: { slug: { in: filter.collectionSlug } } },
      };
    }

    // ─── Full-text search ─────────────────────────────────────────────────────
    if (filter.search?.trim()) {
      const q = filter.search.trim();
      where.OR = [
        { name:        { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
        { sku:         { contains: q, mode: 'insensitive' } },
      ];
    }

    return where;
  }

  // ─── Category descendant helper ───────────────────────────────────────────

  private async getCategoryWithDescendants(slug: string): Promise<string[]> {
    const root = await this.prisma.category.findFirst({ where: { slug } });
    if (!root) return [];

    const ids: string[] = [root.id];
    const queue: string[] = [root.id];

    while (queue.length) {
      const parentId = queue.shift()!;
      const children = await this.prisma.category.findMany({
        where: { parentId },
        select: { id: true },
      });
      for (const c of children) {
        ids.push(c.id);
        queue.push(c.id);
      }
    }
    return ids;
  }

  // ─── Row mapper ───────────────────────────────────────────────────────────

  private mapSummary(row: {
    id: string; name: string; slug: string; sku: string | null;
    basePrice: { toNumber(): number } | null; salePrice: { toNumber(): number } | null;
    hasDiscount: boolean; availability: string; gender: string | null;
    isFeatured: boolean; isBestSeller: boolean; isNewArrival: boolean;
    isTrending: boolean; goldWeight: { toNumber(): number } | null;
    totalWeight: { toNumber(): number } | null;
    category: { id: string; name: string; slug: string } | null;
    brand: { id: string; name: string; slug: string } | null;
    images: { media: { urlThumbnail: string | null } }[];
    attributes: {
      attribute: { slug: string };
      attributeValue: { slug: string; label: string; colorHex: string | null };
    }[];
    createdAt: Date;
  }): ProductSummary {
    return {
      id:           row.id,
      name:         row.name,
      slug:         row.slug,
      sku:          row.sku,
      basePrice:    row.basePrice?.toNumber() ?? null,
      salePrice:    row.salePrice?.toNumber() ?? null,
      hasDiscount:  row.hasDiscount,
      availability: row.availability,
      gender:       row.gender,
      isFeatured:   row.isFeatured,
      isBestSeller: row.isBestSeller,
      isNewArrival: row.isNewArrival,
      isTrending:   row.isTrending,
      goldWeight:   row.goldWeight?.toNumber() ?? null,
      totalWeight:  row.totalWeight?.toNumber() ?? null,
      category:     row.category,
      brand:        row.brand,
      primaryImage: row.images[0]?.media?.urlThumbnail ?? null,
      attributeValues: row.attributes.map((a) => ({
        attributeSlug: a.attribute.slug,
        valueSlug:     a.attributeValue.slug,
        valueLabel:    a.attributeValue.label,
        colorHex:      a.attributeValue.colorHex,
      })),
      createdAt: row.createdAt,
    };
  }
}
