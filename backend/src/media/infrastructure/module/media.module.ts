import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { QueueModule } from '../../../queue/queue.module.js';
import { MEDIA_REPOSITORY } from '../../domain/interfaces/media-repository.interface.js';
import { PRODUCT_IMAGE_REPOSITORY } from '../../domain/interfaces/product-image-repository.interface.js';
import { MediaRepository } from '../../domain/repositories/media.repository.js';
import { ProductImageRepository } from '../../domain/repositories/product-image.repository.js';

// Commands
import { UploadMediaHandler }         from '../../application/services/commands/upload-media/upload-media.handler.js';
import { DeleteMediaHandler }         from '../../application/services/commands/delete-media/delete-media.handler.js';
import { AttachProductImageHandler }  from '../../application/services/commands/attach-product-image/attach-product-image.handler.js';
import { SortProductImagesHandler }   from '../../application/services/commands/sort-product-images/sort-product-images.handler.js';
import { SetPrimaryImageHandler }     from '../../application/services/commands/set-primary-image/set-primary-image.handler.js';
import { DeleteProductImageHandler }  from '../../application/services/commands/delete-product-image/delete-product-image.handler.js';

// Queries
import { GetProductGalleryHandler } from '../../application/services/queries/get-product-gallery/get-product-gallery.handler.js';

// Use-cases
import {
  UploadMediaUsecase,
  DeleteMediaUsecase,
  AttachProductImageUsecase,
  SortProductImagesUsecase,
  SetPrimaryImageUsecase,
  DeleteProductImageUsecase,
  GetProductGalleryUsecase,
} from '../../application/use-cases/index.js';

// Controllers
import { MediaInternalController }          from '../../presentation/controllers/internal/media-internal.controller.js';
import { ProductGalleryInternalController } from '../../presentation/controllers/internal/product-gallery-internal.controller.js';
import { ProductGalleryClientController }   from '../../presentation/controllers/v1/product-gallery-client.controller.js';

const COMMAND_HANDLERS = [
  UploadMediaHandler,
  DeleteMediaHandler,
  AttachProductImageHandler,
  SortProductImagesHandler,
  SetPrimaryImageHandler,
  DeleteProductImageHandler,
];

const QUERY_HANDLERS = [GetProductGalleryHandler];

const USE_CASES = [
  UploadMediaUsecase,
  DeleteMediaUsecase,
  AttachProductImageUsecase,
  SortProductImagesUsecase,
  SetPrimaryImageUsecase,
  DeleteProductImageUsecase,
  GetProductGalleryUsecase,
];

@Module({
  imports: [
    CqrsModule,
    QueueModule,
  ],
  providers: [
    { provide: MEDIA_REPOSITORY,         useClass: MediaRepository },
    { provide: PRODUCT_IMAGE_REPOSITORY, useClass: ProductImageRepository },
    ...COMMAND_HANDLERS,
    ...QUERY_HANDLERS,
    ...USE_CASES,
  ],
  controllers: [
    MediaInternalController,
    ProductGalleryInternalController,
    ProductGalleryClientController,
  ],
})
export class MediaModule {}
