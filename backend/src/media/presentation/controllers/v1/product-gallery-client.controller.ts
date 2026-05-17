import { Controller, Get, Param } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { GetProductGalleryUsecase } from '../../../application/use-cases/get-product-gallery.usecase.js';
import { toApiSuccess } from '../../../../shared/mappers/api-response.mapper.js';
import { toGalleryResponse } from '../../mappers/api-response.mapper.js';

@ApiTags('product-gallery-client')
@Controller('v1/client/products')
export class ProductGalleryClientController {
  constructor(private readonly getGallery: GetProductGalleryUsecase) {}

  @Get(':id/gallery')
  @ApiOperation({ summary: 'گالری تصاویر محصول (عمومی)' })
  @ApiResponse({ status: 200, description: 'لیست تصاویر با URL های AVIF/WebP/JPG' })
  async gallery(@Param('id') productId: string) {
    const items = await this.getGallery.execute(productId);
    return toApiSuccess(toGalleryResponse(productId, items));
  }
}
