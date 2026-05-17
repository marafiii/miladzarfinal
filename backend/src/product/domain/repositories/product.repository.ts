import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/prisma/prisma.service.js';

export const PRODUCT_REPOSITORY = Symbol('PRODUCT_REPOSITORY');

export interface CreateProductInput {
  name: string;
  slug: string;
  sku?: string | null;
  description?: string | null;
  categoryId?: string | null;
  brandId?: string | null;
  basePrice?: number | null;
  salePrice?: number | null;
  costPrice?: number | null;
  currency?: string;
  stockQuantity?: number;
  availability?: string;
  gender?: string | null;
  goldWeight?: number | null;
  totalWeight?: number | null;
  stoneWeight?: number | null;
  isActive?: boolean;
  isFeatured?: boolean;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  isTrending?: boolean;
  hasDiscount?: boolean;
  metaTitle?: string | null;
  metaDescription?: string | null;
  sortOrder?: number;
}

export interface ProductRepositoryPort {
  findById(id: string): Promise<object | null>;
  findBySlug(slug: string): Promise<object | null>;
  slugExists(slug: string, excludeId?: string): Promise<boolean>;
  skuExists(sku: string, excludeId?: string): Promise<boolean>;
  create(input: CreateProductInput): Promise<object>;
  update(id: string, input: Partial<CreateProductInput>): Promise<object>;
  delete(id: string): Promise<void>;

  // Attribute values
  setAttributeValues(productId: string, values: { attributeId: string; attributeValueId: string }[]): Promise<void>;
  removeAttributeValue(productId: string, attributeValueId: string): Promise<void>;

  // Collections
  syncCollections(productId: string, collectionIds: string[]): Promise<void>;

  // Tags
  syncTags(productId: string, tagIds: string[]): Promise<void>;
}

@Injectable()
export class ProductRepository implements ProductRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  findById(id: string) {
    return this.prisma.product.findUnique({
      where: { id },
      include: {
        category:   true,
        brand:      true,
        attributes: { include: { attribute: true, attributeValue: true } },
        variants:   { include: { attributes: { include: { attributeValue: true } } } },
        collections: { include: { collection: true } },
        tags:        { include: { tag: true } },
        images:      { include: { media: true }, orderBy: { sortOrder: 'asc' } },
      },
    });
  }

  findBySlug(slug: string) { return this.prisma.product.findUnique({ where: { slug } }); }

  async slugExists(slug: string, excludeId?: string) {
    return (await this.prisma.product.count({
      where: { slug, ...(excludeId ? { NOT: { id: excludeId } } : {}) },
    })) > 0;
  }

  async skuExists(sku: string, excludeId?: string) {
    return (await this.prisma.product.count({
      where: { sku, ...(excludeId ? { NOT: { id: excludeId } } : {}) },
    })) > 0;
  }

  create(input: CreateProductInput) {
    return this.prisma.product.create({
      data: {
        name:           input.name,
        slug:           input.slug,
        sku:            input.sku            ?? null,
        description:    input.description    ?? null,
        categoryId:     input.categoryId     ?? null,
        brandId:        input.brandId        ?? null,
        basePrice:      input.basePrice      ?? null,
        salePrice:      input.salePrice      ?? null,
        costPrice:      input.costPrice      ?? null,
        currency:       input.currency       ?? 'IRR',
        stockQuantity:  input.stockQuantity  ?? 0,
        availability:   (input.availability  ?? 'IN_STOCK') as 'IN_STOCK',
        gender:         (input.gender        ?? null) as null,
        goldWeight:     input.goldWeight     ?? null,
        totalWeight:    input.totalWeight    ?? null,
        stoneWeight:    input.stoneWeight    ?? null,
        isActive:       input.isActive       ?? true,
        isFeatured:     input.isFeatured     ?? false,
        isBestSeller:   input.isBestSeller   ?? false,
        isNewArrival:   input.isNewArrival   ?? false,
        isTrending:     input.isTrending     ?? false,
        hasDiscount:    input.hasDiscount    ?? false,
        metaTitle:      input.metaTitle      ?? null,
        metaDescription: input.metaDescription ?? null,
        sortOrder:      input.sortOrder      ?? 0,
      },
    });
  }

  update(id: string, input: Partial<CreateProductInput>) {
    return this.prisma.product.update({ where: { id }, data: input as object });
  }

  async delete(id: string) {
    await this.prisma.product.delete({ where: { id } });
  }

  async setAttributeValues(
    productId: string,
    values: { attributeId: string; attributeValueId: string }[],
  ): Promise<void> {
    await this.prisma.$transaction([
      this.prisma.productAttributeValue.deleteMany({ where: { productId } }),
      ...values.map((v) =>
        this.prisma.productAttributeValue.create({
          data: { productId, attributeId: v.attributeId, attributeValueId: v.attributeValueId },
        }),
      ),
    ]);
  }

  async removeAttributeValue(productId: string, attributeValueId: string): Promise<void> {
    await this.prisma.productAttributeValue.deleteMany({ where: { productId, attributeValueId } });
  }

  async syncCollections(productId: string, collectionIds: string[]): Promise<void> {
    await this.prisma.$transaction([
      this.prisma.productCollection.deleteMany({ where: { productId } }),
      this.prisma.productCollection.createMany({
        data: collectionIds.map((collectionId) => ({ productId, collectionId })),
        skipDuplicates: true,
      }),
    ]);
  }

  async syncTags(productId: string, tagIds: string[]): Promise<void> {
    await this.prisma.$transaction([
      this.prisma.productTag.deleteMany({ where: { productId } }),
      this.prisma.productTag.createMany({
        data: tagIds.map((tagId) => ({ productId, tagId })),
        skipDuplicates: true,
      }),
    ]);
  }
}
