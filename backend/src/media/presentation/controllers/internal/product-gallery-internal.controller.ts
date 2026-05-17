import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
  AttachProductImageUsecase,
  DeleteProductImageUsecase,
  GetProductGalleryUsecase,
  SetPrimaryImageUsecase,
  SortProductImagesUsecase,
} from '../../../application/use-cases/index.js';
import { AttachProductImageDto } from '../../dtos/attach-product-image.dto.js';
import { SortProductImagesDto } from '../../dtos/sort-product-images.dto.js';
import { toApiSuccess } from '../../../../shared/mappers/api-response.mapper.js';
import { toGalleryResponse } from '../../mappers/api-response.mapper.js';

@ApiTags('product-gallery-internal')
@Controller('v1/internal/products')
export class ProductGalleryInternalController {
  constructor(
    private readonly attachImage:  AttachProductImageUsecase,
    private readonly getGallery:   GetProductGalleryUsecase,
    private readonly sortImages:   SortProductImagesUsecase,
    private readonly setPrimary:   SetPrimaryImageUsecase,
    private readonly deleteImage:  DeleteProductImageUsecase,
  ) {}

  @Get(':id/gallery')
  @ApiOperation({ summary: 'گالری تصاویر محصول' })
  async gallery(@Param('id') productId: string) {
    const items = await this.getGallery.execute(productId);
    return toApiSuccess(toGalleryResponse(productId, items));
  }

  @Post(':id/images')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'افزودن تصویر به محصول' })
  @ApiResponse({ status: 201, description: 'تصویر به محصول افزوده شد' })
  async attach(
    @Param('id') productId: string,
    @Body() dto: AttachProductImageDto,
  ) {
    const pi = await this.attachImage.execute(productId, dto.mediaId, dto.sortOrder);
    return toApiSuccess(pi, HttpStatus.CREATED);
  }

  @Put(':id/gallery/sort')
  @ApiOperation({ summary: 'به‌روزرسانی ترتیب تصاویر (drag & drop)' })
  async sort(
    @Param('id') _productId: string,
    @Body() dto: SortProductImagesDto,
  ) {
    await this.sortImages.execute(dto.items);
    return toApiSuccess({ updated: true });
  }

  @Put(':id/gallery/:imageId/primary')
  @ApiOperation({ summary: 'تعیین تصویر اصلی محصول' })
  async setPrimaryImage(
    @Param('id')      productId: string,
    @Param('imageId') imageId: string,
  ) {
    await this.setPrimary.execute(productId, imageId);
    return toApiSuccess({ updated: true });
  }

  @Delete('images/:id')
  @ApiOperation({ summary: 'حذف تصویر از گالری محصول' })
  async deleteProductImage(@Param('id') id: string) {
    await this.deleteImage.execute(id);
    return toApiSuccess({ deleted: true });
  }
}
