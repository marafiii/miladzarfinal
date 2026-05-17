import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import {
  PRODUCT_IMAGE_REPOSITORY,
  type ProductImageRepositoryPort,
} from '../../../../domain/interfaces/product-image-repository.interface.js';
import { DeleteProductImageCommand } from './delete-product-image.command.js';

@CommandHandler(DeleteProductImageCommand)
@Injectable()
export class DeleteProductImageHandler
  implements ICommandHandler<DeleteProductImageCommand, void>
{
  constructor(
    @Inject(PRODUCT_IMAGE_REPOSITORY)
    private readonly productImageRepo: ProductImageRepositoryPort,
  ) {}

  async execute(command: DeleteProductImageCommand): Promise<void> {
    const pi = await this.productImageRepo.findById(command.id);
    if (!pi) throw new NotFoundException('تصویر محصول یافت نشد.');
    await this.productImageRepo.delete(command.id);
  }
}
