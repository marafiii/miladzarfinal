import { Controller, Get, Inject, NotFoundException, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Min } from 'class-validator';
import { PRODUCT_REPOSITORY, type ProductRepositoryPort } from '../../../domain/repositories/product.repository.js';
import { SeoSchemaService } from '../../../application/services/seo-schema.service.js';
import { toApiSuccess } from '../../../../shared/mappers/api-response.mapper.js';
import { ConfigService } from '@nestjs/config';

class SitemapQuery {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) limit?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) offset?: number;
}

@ApiTags('products-seo')
@Controller('v1/client/products')
export class ProductSeoController {
  private readonly siteUrl: string;

  constructor(
    @Inject(PRODUCT_REPOSITORY) private readonly repo: ProductRepositoryPort,
    private readonly seo: SeoSchemaService,
    private readonly config: ConfigService,
  ) {
    this.siteUrl = this.config.get<string>('SITE_URL', 'https://example.com');
  }

  /**
   * JSON-LD structured data برای یک محصول.
   * فرانت این را در <script type="application/ld+json"> قرار می‌دهد.
   */
  @Get(':slug/schema')
  @ApiOperation({
    summary: 'دریافت JSON-LD Schema.org برای محصول',
    description: `
خروجی را در \`<head>\` صفحه محصول قرار دهید:
\`\`\`html
<script type="application/ld+json">{{ schema }}</script>
\`\`\`

شامل: Product + AggregateRating + Offer + BreadcrumbList + FAQPage
    `,
  })
  async getSchema(@Param('slug') slug: string) {
    const product = await this.repo.findBySlug(slug) as Record<string, unknown> | null;
    if (!product) throw new NotFoundException('محصول یافت نشد.');

    const p = product as {
      id: string; name: string; slug: string;
      shortDescription: string | null; metaDescription: string | null;
      sku: string | null; gtin: string | null; condition: string;
      basePrice: { toNumber(): number } | null;
      salePrice: { toNumber(): number } | null;
      currency: string; availability: string;
      ratingAverage: number | null; ratingCount: number;
      brand: { name: string } | null;
      category: { name: string; slug: string } | null;
      images: { media: { urlLarge: string | null; urlOriginal: string | null; altText: string | null } }[];
      attributes: { attribute: { displayName: string }; attributeValue: { label: string } }[];
      specifications: { label: string; value: string }[] | null;
      questions: { question: string; answer: string | null }[];
    };

    const productSchema = this.seo.productJsonLd({
      id:               p.id,
      name:             p.name,
      slug:             p.slug,
      shortDescription: p.shortDescription,
      metaDescription:  p.metaDescription,
      sku:              p.sku,
      gtin:             p.gtin,
      condition:        p.condition,
      basePrice:        p.basePrice?.toNumber() ?? null,
      salePrice:        p.salePrice?.toNumber() ?? null,
      currency:         p.currency,
      availability:     p.availability,
      ratingAverage:    p.ratingAverage,
      ratingCount:      p.ratingCount,
      brand:            p.brand,
      category:         p.category,
      images:           p.images?.map((i) => i.media),
      attributes:       p.attributes?.map((a) => ({
        attributeDisplayName: a.attribute.displayName,
        valueLabel:           a.attributeValue.label,
      })),
      specifications:   p.specifications,
    });

    const breadcrumbs = [
      { name: 'خانه', url: this.siteUrl },
      ...(p.category ? [{
        name: p.category.name,
        url:  `${this.siteUrl}/category/${p.category.slug}`,
      }] : []),
      { name: p.name, url: `${this.siteUrl}/products/${p.slug}` },
    ];
    const breadcrumbSchema = this.seo.breadcrumbJsonLd(breadcrumbs);

    const answeredQuestions = (p.questions ?? [])
      .filter((q) => q.answer)
      .slice(0, 10)
      .map((q) => ({ question: q.question, answer: q.answer! }));

    return toApiSuccess({
      product:    productSchema,
      breadcrumb: breadcrumbSchema,
      ...(answeredQuestions.length ? { faq: this.seo.faqJsonLd(answeredQuestions) } : {}),
    });
  }

  /**
   * Sitemap XML data — فرانت یا SSR از این endpoint برای ساخت sitemap.xml استفاده می‌کند.
   */
  @Get('../sitemap')
  @ApiOperation({
    summary: 'داده‌های Sitemap محصولات',
    description: 'لیست URL، آخرین تغییر، اولویت، و changefreq همه محصولات ایندکس‌پذیر.',
  })
  @ApiQuery({ name: 'limit', required: false }) @ApiQuery({ name: 'offset', required: false })
  async getSitemapData(@Query() q: SitemapQuery) {
    const limit  = Math.min(q.limit ?? 500, 1000);
    const offset = q.offset ?? 0;

    // فقط محصولات فعال و قابل ایندکس
    const rows = await (this.repo as unknown as {
      findSitemapProducts(limit: number, offset: number): Promise<{
        slug: string; updatedAt: Date; sitemapPriority: number; sitemapChangeFreq: string
      }[]>;
    }).findSitemapProducts(limit, offset).catch(() =>
      // fallback اگر findSitemapProducts هنوز پیاده نشده
      [] as { slug: string; updatedAt: Date; sitemapPriority: number; sitemapChangeFreq: string }[]
    );

    const entries = rows.map((r) => ({
      url:        `${this.siteUrl}/products/${r.slug}`,
      lastmod:    r.updatedAt.toISOString().split('T')[0],
      priority:   r.sitemapPriority,
      changefreq: r.sitemapChangeFreq.toLowerCase(),
    }));

    return toApiSuccess(entries);
  }
}
