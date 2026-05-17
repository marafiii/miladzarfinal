import { Module } from '@nestjs/common';
import { ATTRIBUTE_REPOSITORY } from '../../domain/interfaces/attribute-repository.interface.js';
import { AttributeRepository } from '../../domain/repositories/attribute.repository.js';
import { AttributeInternalController } from '../../presentation/controllers/internal/attribute-internal.controller.js';

@Module({
  providers: [{ provide: ATTRIBUTE_REPOSITORY, useClass: AttributeRepository }],
  controllers: [AttributeInternalController],
  exports: [{ provide: ATTRIBUTE_REPOSITORY, useClass: AttributeRepository }],
})
export class AttributeModule {}
