export type SortOption =
  | 'newest'
  | 'oldest'
  | 'price_asc'
  | 'price_desc'
  | 'bestseller'
  | 'trending'
  | 'featured';

export type ProductAvailability = 'IN_STOCK' | 'OUT_OF_STOCK' | 'PRE_ORDER' | 'READY_TO_SHIP';
export type ProductGender       = 'MEN' | 'WOMEN' | 'KIDS' | 'UNISEX';

/**
 * Input to the dynamic filter engine.
 * Attribute filters use the attribute slug as key and an array of value slugs.
 * Example: attrs: { material: ['gold','rose-gold'], stone: ['diamond'] }
 */
export interface ProductFilterInput {
  // ─── Category / collection ─────────────────────────────────────────────────
  categorySlug?:   string;
  collectionSlug?: string[];
  brandSlug?:      string[];

  // ─── Dynamic attribute filters (AND between attrs, OR within each attr) ────
  attrs?: Record<string, string[]>;

  // ─── Price ─────────────────────────────────────────────────────────────────
  priceMin?: number;
  priceMax?: number;

  // ─── Weight ─────────────────────────────────────────────────────────────────
  goldWeightMin?:  number;
  goldWeightMax?:  number;
  totalWeightMin?: number;
  totalWeightMax?: number;

  // ─── Quick filters ──────────────────────────────────────────────────────────
  gender?:       ProductGender[];
  availability?: ProductAvailability[];

  // ─── Boolean flags ──────────────────────────────────────────────────────────
  isFeatured?:   boolean;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  isTrending?:   boolean;
  hasDiscount?:  boolean;

  // ─── Full-text search ───────────────────────────────────────────────────────
  search?: string;

  // ─── Sorting & pagination ──────────────────────────────────────────────────
  sortBy?: SortOption;
  limit?:  number;
  offset?: number;
}

export interface ProductListResult {
  items: ProductSummary[];
  total: number;
  limit: number;
  offset: number;
}

export interface ProductSummary {
  id: string;
  name: string;
  slug: string;
  sku: string | null;
  basePrice: number | null;
  salePrice: number | null;
  hasDiscount: boolean;
  availability: string;
  gender: string | null;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isTrending: boolean;
  goldWeight: number | null;
  totalWeight: number | null;
  category: { id: string; name: string; slug: string } | null;
  brand: { id: string; name: string; slug: string } | null;
  primaryImage: string | null;
  attributeValues: { attributeSlug: string; valueSlug: string; valueLabel: string; colorHex: string | null }[];
  createdAt: Date;
}

export interface FacetValue {
  id: string;
  slug: string;
  label: string;
  colorHex: string | null;
  count: number;
}

export interface AttributeFacet {
  id: string;
  slug: string;
  displayName: string;
  filterType: string;
  inputType: string;
  unit: string | null;
  values: FacetValue[];
}

export interface PriceRange { min: number; max: number }

export interface FilterFacetsResult {
  attributes: AttributeFacet[];
  priceRange:  PriceRange | null;
  weightRange: PriceRange | null;
  brands:      FacetValue[];
  collections: FacetValue[];
}
