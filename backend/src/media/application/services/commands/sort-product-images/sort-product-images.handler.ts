import { Inject, Injectable } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import {
  PRODUCT_IMAGE_REPOSITORY,
  type ProductImageRepositoryPort,
} from '../../../../domain/interfaces/product-image-repository.interface.js';
import { SortProductImagesCommand } from './sort-product-images.command.js';

@CommandHandler(SortProductImagesCommand)
@Injectable()
export class SortProductImagesHandler
  implements ICommandHandler<SortProductImagesCommand, void>
{
  constructor(
    @Inject(PRODUCT_IMAGE_REPOSITORY)
    private readonly productImageRepo: ProductImageRepositoryPort,
  ) {}

  async execute(command: SortProductImagesCommand): Promise<void> {
    await this.productImageRepo.updateSortOrders(command.items);
  }
}
