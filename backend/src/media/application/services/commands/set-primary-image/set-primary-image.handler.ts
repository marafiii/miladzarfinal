import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import {
  PRODUCT_IMAGE_REPOSITORY,
  type ProductImageRepositoryPort,
} from '../../../../domain/interfaces/product-image-repository.interface.js';
import { SetPrimaryImageCommand } from './set-primary-image.command.js';

@CommandHandler(SetPrimaryImageCommand)
@Injectable()
export class SetPrimaryImageHandler
  implements ICommandHandler<SetPrimaryImageCommand, void>
{
  constructor(
    @Inject(PRODUCT_IMAGE_REPOSITORY)
    private readonly productImageRepo: ProductImageRepositoryPort,
  ) {}

  async execute(command: SetPrimaryImageCommand): Promise<void> {
    const pi = await this.productImageRepo.findById(command.productImageId);
    if (!pi || pi.productId !== command.productId) {
      throw new NotFoundException('تصویر یافت نشد یا متعلق به این محصول نیست.');
    }
    await this.productImageRepo.setPrimary(command.productId, command.productImageId);
  }
}
