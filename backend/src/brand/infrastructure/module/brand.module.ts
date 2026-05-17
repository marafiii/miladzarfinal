import { Module } from '@nestjs/common';
import { BRAND_REPOSITORY, BrandRepository } from '../../domain/repositories/brand.repository.js';
import { BrandInternalController } from '../../presentation/controllers/brand-internal.controller.js';

@Module({
  providers: [{ provide: BRAND_REPOSITORY, useClass: BrandRepository }],
  controllers: [BrandInternalController],
  exports: [{ provide: BRAND_REPOSITORY, useClass: BrandRepository }],
})
export class BrandModule {}
