import { Controller, Get, Inject, NotFoundException, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { PRODUCT_REPOSITORY, type ProductRepositoryPort } from '../../../domain/repositories/product.repository.js';
import { FilterQueryBuilderService } from '../../../infrastructure/services/filter-query-builder.service.js';
import { ProductFilterDto } from '../../dtos/product-filter.dto.js';
import { toApiSuccess } from '../../../../shared/mappers/api-response.mapper.js';
import type { ProductFilterInput } from '../../../application/types/product-filter.types.js';

@ApiTags('products')
@Controller('v1/client/products')
export class ProductClientController {
  constructor(
    @Inject(PRODUCT_REPOSITORY) private readonly repo: ProductRepositoryPort,
    private readonly filterBuilder: FilterQueryBuilderService,
  ) {}

  // ─── GET /v1/client/products ───────────────────────────────────────────────
  @Get()
  @ApiOperation({
    summary: 'لیست محصولات با فیلتر پویا',
    description: `
**نمونه درخواست:**
\`GET /v1/client/products?categorySlug=rings&attrs[material]=gold,rose-gold&attrs[stone]=diamond&priceMin=1000000&priceMax=50000000&gender=WOMEN&sortBy=newest&limit=24&offset=0\`

**توضیح فیلتر attrs:**
هر کلید، slug یک attribute است و مقدار آن فهرستی از value slugها جدا شده با ویرگول است.
فیلتر بین attribute‌های مختلف AND و بین مقادیر یک attribute OR عمل می‌کند.
    `,
  })
  async list(@Query() query: ProductFilterDto) {
    const input = this.toFilterInput(query);
    const result = await this.filterBuilder.listProducts(input);
    return {
      data: result.items,
      meta: {
        status_code: 200,
        timestamp:   new Date().toISOString(),
        pagination: {
          total_items: result.total,
          limit:       result.limit,
          offset:      result.offset,
        },
      },
    };
  }

  // ─── GET /v1/client/products/filters ──────────────────────────────────────
  @Get('filters')
  @ApiOperation({
    summary: 'بازگشت فیلترهای پویا با تعداد (faceted)',
    description: `
بازگشت تمام ویژگی‌های فیلتراپذیر به همراه تعداد محصولات برای هر گزینه.
همان پارامترهای /products را قبول می‌کند و facetها را روی نتایج همان فیلتر محاسبه می‌کند.
    `,
  })
  async getFilters(@Query() query: ProductFilterDto) {
    const input = this.toFilterInput(query);
    const facets = await this.filterBuilder.getFacets(input);
    return toApiSuccess(facets);
  }

  // ─── GET /v1/client/products/search ────────────────────────────────────────
  @Get('search')
  @ApiOperation({ summary: 'جستجوی full-text محصولات' })
  @ApiQuery({ name: 'q', description: 'متن جستجو', required: true })
  async search(@Query('q') q: string, @Query() query: ProductFilterDto) {
    const input = this.toFilterInput({ ...query, search: q });
    const result = await this.filterBuilder.listProducts(input);
    return {
      data: result.items,
      meta: {
        status_code: 200,
        timestamp:   new Date().toISOString(),
        pagination: {
          total_items: result.total,
          limit:       result.limit,
          offset:      result.offset,
        },
      },
    };
  }

  // ─── GET /v1/client/products/:slug ─────────────────────────────────────────
  @Get(':slug')
  @ApiOperation({ summary: 'جزئیات یک محصول با slug' })
  async getOne(@Param('slug') slug: string) {
    const product = await this.repo.findBySlug(slug);
    if (!product) throw new NotFoundException('محصول یافت نشد.');
    return toApiSuccess(product);
  }

  // ─── Helpers ───────────────────────────────────────────────────────────────

  private toFilterInput(query: ProductFilterDto & { search?: string }): ProductFilterInput {
    // Parse comma-separated attrs values to string[]
    const attrs: Record<string, string[]> = {};
    if (query.attrs) {
      for (const [key, val] of Object.entries(query.attrs)) {
        attrs[key] = typeof val === 'string' ? val.split(',').map((v) => v.trim()).filter(Boolean) : [];
      }
    }

    return {
      categorySlug:    query.categorySlug,
      brandSlug:       query.brandSlug?.split(',').map((s) => s.trim()).filter(Boolean),
      collectionSlug:  query.collectionSlug?.split(',').map((s) => s.trim()).filter(Boolean),
      attrs:           Object.keys(attrs).length ? attrs : undefined,
      priceMin:        query.priceMin,
      priceMax:        query.priceMax,
      goldWeightMin:   query.goldWeightMin,
      goldWeightMax:   query.goldWeightMax,
      totalWeightMin:  query.totalWeightMin,
      totalWeightMax:  query.totalWeightMax,
      gender:          query.gender?.split(',').map((s) => s.trim()).filter(Boolean) as ProductFilterInput['gender'],
      availability:    query.availability?.split(',').map((s) => s.trim()).filter(Boolean) as ProductFilterInput['availability'],
      isFeatured:      query.isFeatured,
      isBestSeller:    query.isBestSeller,
      isNewArrival:    query.isNewArrival,
      isTrending:      query.isTrending,
      hasDiscount:     query.hasDiscount,
      search:          query.search,
      sortBy:          query.sortBy,
      limit:           query.limit,
      offset:          query.offset,
    };
  }
}
