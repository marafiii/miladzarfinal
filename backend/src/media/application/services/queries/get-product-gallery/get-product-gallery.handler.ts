import { Inject, Injectable } from '@nestjs/common';
import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import {
  PRODUCT_IMAGE_REPOSITORY,
  type GalleryItem,
  type ProductImageRepositoryPort,
} from '../../../../domain/interfaces/product-image-repository.interface.js';
import { GetProductGalleryQuery } from './get-product-gallery.query.js';

@QueryHandler(GetProductGalleryQuery)
@Injectable()
export class GetProductGalleryHandler
  implements IQueryHandler<GetProductGalleryQuery, GalleryItem[]>
{
  constructor(
    @Inject(PRODUCT_IMAGE_REPOSITORY)
    private readonly productImageRepo: ProductImageRepositoryPort,
  ) {}

  execute(query: GetProductGalleryQuery): Promise<GalleryItem[]> {
    return this.productImageRepo.findByProduct(query.productId);
  }
}
