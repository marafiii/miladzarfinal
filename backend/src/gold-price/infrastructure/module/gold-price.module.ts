import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';

import { GOLD_PRICE_REPOSITORY, GoldPriceRepository } from '../../domain/repositories/gold-price.repository.js';
import { GoldPriceCacheService } from '../../application/services/gold-price-cache.service.js';
import { GoldPriceFetcherService } from '../../application/services/gold-price-fetcher.service.js';
import { ProductPriceCalculatorService } from '../../application/services/product-price-calculator.service.js';
import { GoldPriceScheduler } from '../schedulers/gold-price.scheduler.js';
import { GoldPriceInternalController } from '../../presentation/controllers/internal/gold-price-internal.controller.js';
import { GoldPriceClientController } from '../../presentation/controllers/v1/gold-price-client.controller.js';

@Module({
  imports: [ScheduleModule.forRoot()],
  providers: [
    { provide: GOLD_PRICE_REPOSITORY, useClass: GoldPriceRepository },
    GoldPriceCacheService,
    GoldPriceFetcherService,
    ProductPriceCalculatorService,
    GoldPriceScheduler,
  ],
  controllers: [
    GoldPriceInternalController,
    GoldPriceClientController,
  ],
  exports: [
    GoldPriceCacheService,
    ProductPriceCalculatorService,
  ],
})
export class GoldPriceModule {}
