import { Injectable } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { GetProductGalleryQuery } from '../services/queries/get-product-gallery/get-product-gallery.query.js';

@Injectable()
export class GetProductGalleryUsecase {
  constructor(private readonly queryBus: QueryBus) {}

  execute(productId: string) {
    return this.queryBus.execute(new GetProductGalleryQuery(productId));
  }
}
