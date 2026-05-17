import { Module } from '@nestjs/common';
import { COLLECTION_REPOSITORY, CollectionRepository } from '../../domain/repositories/collection.repository.js';
import { CollectionInternalController } from '../../presentation/controllers/collection-internal.controller.js';

@Module({
  providers: [{ provide: COLLECTION_REPOSITORY, useClass: CollectionRepository }],
  controllers: [CollectionInternalController],
  exports: [{ provide: COLLECTION_REPOSITORY, useClass: CollectionRepository }],
})
export class CollectionModule {}
