import { Module } from '@nestjs/common';
import { PRODUCT_REPOSITORY, ProductRepository } from '../../domain/repositories/product.repository.js';
import { FilterQueryBuilderService } from '../services/filter-query-builder.service.js';
import { SeoSchemaService } from '../../application/services/seo-schema.service.js';
import { ProductClientController } from '../../presentation/controllers/v1/product-client.controller.js';
import { ProductSeoController } from '../../presentation/controllers/v1/product-seo.controller.js';
import { ProductInternalController } from '../../presentation/controllers/internal/product-internal.controller.js';

@Module({
  providers: [
    { provide: PRODUCT_REPOSITORY, useClass: ProductRepository },
    FilterQueryBuilderService,
    SeoSchemaService,
  ],
  controllers: [ProductClientController, ProductSeoController, ProductInternalController],
  exports: [FilterQueryBuilderService, SeoSchemaService],
})
export class ProductModule {}
