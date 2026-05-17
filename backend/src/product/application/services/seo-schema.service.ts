import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const AVAILABILITY_MAP: Record<string, string> = {
  IN_STOCK:     'https://schema.org/InStock',
  OUT_OF_STOCK: 'https://schema.org/OutOfStock',
  PRE_ORDER:    'https://schema.org/PreOrder',
  READY_TO_SHIP:'https://schema.org/InStoreOnly',
};

export interface ProductJsonLdInput {
  id:          string;
  name:        string;
  slug:        string;
  shortDescription?: string | null;
  metaDescription?:  string | null;
  sku?:        string | null;
  gtin?:       string | null;
  condition?:  string;
  basePrice?:  number | null;
  salePrice?:  number | null;
  currency?:   string;
  availability?: string;
  ratingAverage?: number | null;
  ratingCount?:   number;
  brand?:      { name: string } | null;
  category?:   { name: string; slug: string } | null;
  images?:     { urlLarge: string | null; urlOriginal: string | null; altText: string | null }[];
  attributes?: { attributeDisplayName: string; valueLabel: string }[];
  reviews?:    { authorName: string; rating: number; title?: string | null; body: string; createdAt: Date }[];
  specifications?: { label: string; value: string }[] | null;
  breadcrumbs?:    { name: string; url: string }[];
}

/**
 * سرویس تولید JSON-LD (schema.org) برای سئوی محصولات.
 *
 * خروجی در <script type="application/ld+json"> درون <head> قرار می‌گیرد.
 * Google این اطلاعات را برای Rich Results (امتیاز ستاره، قیمت، موجودی) استفاده می‌کند.
 */
@Injectable()
export class SeoSchemaService {
  constructor(private readonly config: ConfigService) {}

  private get siteUrl(): string {
    return this.config.get<string>('SITE_URL', 'https://example.com');
  }

  private get shopName(): string {
    return this.config.get<string>('SHOP_NAME', 'فروشگاه طلا');
  }

  // ─── Product Schema ─────────────────────────────────────────────────────────

  productJsonLd(input: ProductJsonLdInput): object {
    const price = input.salePrice ?? input.basePrice;
    const url   = `${this.siteUrl}/products/${input.slug}`;
    const description = input.shortDescription ?? input.metaDescription ?? '';

    const schema: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type':    'Product',
      '@id':      `${url}#product`,
      name:        input.name,
      description,
      url,

      // تصاویر — Google حداقل یک تصویر با نسبت ۱۶:۹، ۴:۳، یا ۱:۱ می‌خواهد
      image: (input.images ?? [])
        .map((i) => i.urlLarge ?? i.urlOriginal)
        .filter(Boolean),

      // SKU و GTIN برای Google Shopping اجباری هستند
      ...(input.sku  ? { sku:  input.sku }  : {}),
      ...(input.gtin ? { gtin: input.gtin } : {}),

      // وضعیت محصول
      itemCondition: input.condition === 'REFURBISHED'
        ? 'https://schema.org/RefurbishedCondition'
        : 'https://schema.org/NewCondition',

      // برند
      ...(input.brand ? {
        brand: { '@type': 'Brand', name: input.brand.name },
      } : {}),

      // دسته‌بندی — schema.org category ترجیحاً کامل‌ترین path باشد
      ...(input.category ? { category: input.category.name } : {}),

      // مشخصات فنی — هر ویژگی یک PropertyValue
      ...(this.buildProperties(input)),

      // قیمت و موجودی
      offers: this.buildOffer({ price, currency: input.currency, availability: input.availability, url }),

      // امتیاز کلی (از DB denormalized)
      ...(input.ratingCount && input.ratingCount > 0 && input.ratingAverage ? {
        aggregateRating: {
          '@type':       'AggregateRating',
          ratingValue:   input.ratingAverage.toFixed(1),
          reviewCount:   input.ratingCount,
          bestRating:    '5',
          worstRating:   '1',
        },
      } : {}),

      // چند نقد اول برای Rich Results (حداکثر ۵)
      ...((input.reviews?.length) ? {
        review: input.reviews.slice(0, 5).map((r) => ({
          '@type':       'Review',
          author:        { '@type': 'Person', name: r.authorName },
          reviewRating:  { '@type': 'Rating', ratingValue: r.rating, bestRating: 5, worstRating: 1 },
          ...(r.title ? { name: r.title } : {}),
          reviewBody:    r.body,
          datePublished: r.createdAt.toISOString().split('T')[0],
        })),
      } : {}),
    };

    return schema;
  }

  // ─── Breadcrumb Schema ───────────────────────────────────────────────────────

  breadcrumbJsonLd(items: { name: string; url: string }[]): object {
    return {
      '@context': 'https://schema.org',
      '@type':    'BreadcrumbList',
      itemListElement: items.map((item, idx) => ({
        '@type':   'ListItem',
        position:  idx + 1,
        name:      item.name,
        item:      item.url,
      })),
    };
  }

  // ─── FAQ Schema (از سوال‌های پاسخ‌داده‌شده) ──────────────────────────────────

  faqJsonLd(questions: { question: string; answer: string }[]): object {
    return {
      '@context': 'https://schema.org',
      '@type':    'FAQPage',
      mainEntity: questions.map((q) => ({
        '@type':        'Question',
        name:           q.question,
        acceptedAnswer: { '@type': 'Answer', text: q.answer },
      })),
    };
  }

  // ─── Organization Schema (یک‌بار در <head> سایت) ────────────────────────────

  organizationJsonLd(): object {
    return {
      '@context': 'https://schema.org',
      '@type':    'JewelryStore',
      name:       this.shopName,
      url:        this.siteUrl,
      // سایر فیلدها (logo, address, telephone) از config خوانده می‌شود
    };
  }

  // ─── Private helpers ──────────────────────────────────────────────────────────

  private buildOffer(opts: {
    price?: number | null;
    currency?: string;
    availability?: string;
    url: string;
  }): object {
    return {
      '@type':          'Offer',
      '@id':            `${opts.url}#offer`,
      priceCurrency:    opts.currency ?? 'IRR',
      ...(opts.price !== null && opts.price !== undefined ? { price: opts.price } : {}),
      availability:     AVAILABILITY_MAP[opts.availability ?? 'IN_STOCK'] ?? AVAILABILITY_MAP['IN_STOCK'],
      itemCondition:    'https://schema.org/NewCondition',
      seller: {
        '@type': 'Organization',
        name:    this.shopName,
        url:     this.siteUrl,
      },
      // priceValidUntil برای سایت‌هایی که قیمت تغییر می‌کند — یک سال آینده
      priceValidUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
        .toISOString().split('T')[0],
    };
  }

  private buildProperties(input: ProductJsonLdInput): Record<string, unknown> {
    const props: { '@type': string; name: string; value: string }[] = [];

    // ویژگی‌های پویا (material, stone, ...)
    for (const attr of input.attributes ?? []) {
      props.push({ '@type': 'PropertyValue', name: attr.attributeDisplayName, value: attr.valueLabel });
    }

    // مشخصات فنی از جدول specifications JSON
    for (const spec of input.specifications ?? []) {
      props.push({ '@type': 'PropertyValue', name: spec.label, value: spec.value });
    }

    return props.length ? { additionalProperty: props } : {};
  }
}
