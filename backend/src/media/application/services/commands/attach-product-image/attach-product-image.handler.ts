import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import {
  MEDIA_REPOSITORY,
  type MediaRepositoryPort,
} from '../../../../domain/interfaces/media-repository.interface.js';
import {
  PRODUCT_IMAGE_REPOSITORY,
  type ProductImageRepositoryPort,
} from '../../../../domain/interfaces/product-image-repository.interface.js';
import { ProductImageEntity } from '../../../../domain/models/entities/product-image.entity.js';
import { AttachProductImageCommand } from './attach-product-image.command.js';

@CommandHandler(AttachProductImageCommand)
@Injectable()
export class AttachProductImageHandler
  implements ICommandHandler<AttachProductImageCommand, ProductImageEntity>
{
  constructor(
    @Inject(MEDIA_REPOSITORY)         private readonly mediaRepo: MediaRepositoryPort,
    @Inject(PRODUCT_IMAGE_REPOSITORY) private readonly productImageRepo: ProductImageRepositoryPort,
  ) {}

  async execute(command: AttachProductImageCommand): Promise<ProductImageEntity> {
    const media = await this.mediaRepo.findById(command.mediaId);
    if (!media) throw new BadRequestException('فایل مدیا یافت نشد.');
    if (media.status !== 'READY') {
      throw new BadRequestException('تصویر هنوز در حال پردازش است. لطفاً کمی صبر کنید.');
    }

    return this.productImageRepo.attach(command.productId, command.mediaId, command.sortOrder);
  }
}
