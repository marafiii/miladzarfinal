import {
  Body, ConflictException, Controller, Delete, Get,
  HttpCode, HttpStatus, Inject, NotFoundException, Param, Patch, Post,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { PRODUCT_REPOSITORY, type ProductRepositoryPort } from '../../../domain/repositories/product.repository.js';
import { CreateProductDto, UpdateProductDto } from '../../dtos/create-product.dto.js';
import { toApiSuccess } from '../../../../shared/mappers/api-response.mapper.js';

@ApiTags('products-internal')
@Controller('v1/internal/products')
export class ProductInternalController {
  constructor(
    @Inject(PRODUCT_REPOSITORY) private readonly repo: ProductRepositoryPort,
  ) {}

  @Get(':id')
  @ApiOperation({ summary: 'دریافت محصول با ID (ادمین)' })
  async getOne(@Param('id') id: string) {
    const product = await this.repo.findById(id);
    if (!product) throw new NotFoundException('محصول یافت نشد.');
    return toApiSuccess(product);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'ایجاد محصول جدید' })
  async create(@Body() dto: CreateProductDto) {
    if (await this.repo.slugExists(dto.slug)) {
      throw new ConflictException('این slug قبلاً استفاده شده است.');
    }
    if (dto.sku && await this.repo.skuExists(dto.sku)) {
      throw new ConflictException('این SKU قبلاً استفاده شده است.');
    }

    const product = await this.repo.create({
      name:           dto.name,
      slug:           dto.slug,
      sku:            dto.sku,
      description:    dto.description,
      categoryId:     dto.categoryId,
      brandId:        dto.brandId,
      basePrice:      dto.basePrice,
      salePrice:      dto.salePrice,
      costPrice:      dto.costPrice,
      currency:       dto.currency,
      stockQuantity:  dto.stockQuantity,
      availability:   dto.availability,
      gender:         dto.gender,
      goldWeight:     dto.goldWeight,
      totalWeight:    dto.totalWeight,
      stoneWeight:    dto.stoneWeight,
      isActive:       dto.isActive,
      isFeatured:     dto.isFeatured,
      isNewArrival:   dto.isNewArrival,
      hasDiscount:    dto.hasDiscount,
      metaTitle:      dto.metaTitle,
      metaDescription: dto.metaDescription,
      sortOrder:      dto.sortOrder,
    }) as { id: string };

    if (dto.attributeValues?.length) {
      await this.repo.setAttributeValues(product.id, dto.attributeValues);
    }
    if (dto.collectionIds?.length) {
      await this.repo.syncCollections(product.id, dto.collectionIds);
    }
    if (dto.tagIds?.length) {
      await this.repo.syncTags(product.id, dto.tagIds);
    }

    const full = await this.repo.findById(product.id);
    return toApiSuccess(full, HttpStatus.CREATED);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'ویرایش محصول' })
  async update(@Param('id') id: string, @Body() dto: UpdateProductDto) {
    const existing = await this.repo.findById(id) as { slug: string; sku?: string | null } | null;
    if (!existing) throw new NotFoundException('محصول یافت نشد.');
    if (dto.slug && dto.slug !== existing.slug && await this.repo.slugExists(dto.slug, id)) {
      throw new ConflictException('slug تکراری است.');
    }
    if (dto.sku && dto.sku !== existing.sku && await this.repo.skuExists(dto.sku, id)) {
      throw new ConflictException('SKU تکراری است.');
    }

    await this.repo.update(id, {
      name: dto.name, slug: dto.slug, sku: dto.sku,
      description: dto.description, categoryId: dto.categoryId, brandId: dto.brandId,
      basePrice: dto.basePrice, salePrice: dto.salePrice, costPrice: dto.costPrice,
      currency: dto.currency, stockQuantity: dto.stockQuantity, availability: dto.availability,
      gender: dto.gender, goldWeight: dto.goldWeight, totalWeight: dto.totalWeight,
      stoneWeight: dto.stoneWeight, isActive: dto.isActive, isFeatured: dto.isFeatured,
      isNewArrival: dto.isNewArrival, hasDiscount: dto.hasDiscount,
      metaTitle: dto.metaTitle, metaDescription: dto.metaDescription, sortOrder: dto.sortOrder,
    });

    if (dto.attributeValues !== undefined) {
      await this.repo.setAttributeValues(id, dto.attributeValues ?? []);
    }
    if (dto.collectionIds !== undefined) {
      await this.repo.syncCollections(id, dto.collectionIds ?? []);
    }
    if (dto.tagIds !== undefined) {
      await this.repo.syncTags(id, dto.tagIds ?? []);
    }

    return toApiSuccess(await this.repo.findById(id));
  }

  @Delete(':id')
  @ApiOperation({ summary: 'حذف محصول' })
  async remove(@Param('id') id: string) {
    if (!await this.repo.findById(id)) throw new NotFoundException('محصول یافت نشد.');
    await this.repo.delete(id);
    return toApiSuccess({ deleted: true });
  }
}
