import { Transform, Type } from 'class-transformer';
import {
  IsArray, IsBoolean, IsIn, IsInt, IsNumber, IsOptional, IsString,
  Min, ValidateIf,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import type { ProductAvailability, ProductGender, SortOption } from '../../application/types/product-filter.types.js';

const SORT_OPTIONS: SortOption[] = ['newest','oldest','price_asc','price_desc','bestseller','trending','featured'];
const AVAILABILITIES: ProductAvailability[] = ['IN_STOCK','OUT_OF_STOCK','PRE_ORDER','READY_TO_SHIP'];
const GENDERS: ProductGender[] = ['MEN','WOMEN','KIDS','UNISEX'];

export class ProductFilterDto {
  // ─── Category ──────────────────────────────────────────────────────────────
  @ApiPropertyOptional({ example: 'rings' }) @IsOptional() @IsString() categorySlug?: string;

  // ─── Brand & collection (comma-separated) ──────────────────────────────────
  @ApiPropertyOptional({ example: 'brand-a,brand-b' })
  @IsOptional() @IsString()
  brandSlug?: string;

  @ApiPropertyOptional({ example: 'summer-collection,bridal' })
  @IsOptional() @IsString()
  collectionSlug?: string;

  // ─── Dynamic attribute filters (format: ?attrs[material]=gold,rose-gold) ──
  @ApiPropertyOptional({
    description: 'فیلتر پویا ویژگی‌ها. مثال: attrs[material]=gold,rose-gold&attrs[stone]=diamond',
    type: 'object',
    additionalProperties: { type: 'string' },
  })
  @IsOptional()
  attrs?: Record<string, string>;   // will be parsed to string[] in use

  // ─── Price ─────────────────────────────────────────────────────────────────
  @ApiPropertyOptional({ example: 1000000 }) @IsOptional() @Type(() => Number) @IsNumber() @Min(0) priceMin?: number;
  @ApiPropertyOptional({ example: 50000000 }) @IsOptional() @Type(() => Number) @IsNumber() @Min(0) priceMax?: number;

  // ─── Weight ─────────────────────────────────────────────────────────────────
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() @Min(0) goldWeightMin?: number;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() @Min(0) goldWeightMax?: number;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() @Min(0) totalWeightMin?: number;
  @ApiPropertyOptional() @IsOptional() @Type(() => Number) @IsNumber() @Min(0) totalWeightMax?: number;

  // ─── Quick filters ──────────────────────────────────────────────────────────
  @ApiPropertyOptional({ example: 'WOMEN,UNISEX' })
  @IsOptional() @IsString()
  gender?: string;

  @ApiPropertyOptional({ example: 'IN_STOCK,PRE_ORDER' })
  @IsOptional() @IsString()
  availability?: string;

  // ─── Boolean flags ──────────────────────────────────────────────────────────
  @ApiPropertyOptional() @IsOptional() @Transform(({ value }) => value === 'true') @IsBoolean() isFeatured?: boolean;
  @ApiPropertyOptional() @IsOptional() @Transform(({ value }) => value === 'true') @IsBoolean() isBestSeller?: boolean;
  @ApiPropertyOptional() @IsOptional() @Transform(({ value }) => value === 'true') @IsBoolean() isNewArrival?: boolean;
  @ApiPropertyOptional() @IsOptional() @Transform(({ value }) => value === 'true') @IsBoolean() isTrending?: boolean;
  @ApiPropertyOptional() @IsOptional() @Transform(({ value }) => value === 'true') @IsBoolean() hasDiscount?: boolean;

  // ─── Search ─────────────────────────────────────────────────────────────────
  @ApiPropertyOptional({ example: 'انگشتر الماس' }) @IsOptional() @IsString() search?: string;

  // ─── Sorting ────────────────────────────────────────────────────────────────
  @ApiPropertyOptional({ enum: SORT_OPTIONS, default: 'newest' })
  @IsOptional() @IsIn(SORT_OPTIONS)
  sortBy?: SortOption;

  // ─── Pagination ─────────────────────────────────────────────────────────────
  @ApiPropertyOptional({ default: 24 }) @IsOptional() @Type(() => Number) @IsInt() @Min(1) limit?: number;
  @ApiPropertyOptional({ default: 0  }) @IsOptional() @Type(() => Number) @IsInt() @Min(0) offset?: number;
}
