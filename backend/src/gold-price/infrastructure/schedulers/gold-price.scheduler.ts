import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Inject } from '@nestjs/common';
import { GoldPriceFetcherService } from '../../application/services/gold-price-fetcher.service.js';
import { GoldPriceCacheService } from '../../application/services/gold-price-cache.service.js';
import { GOLD_PRICE_REPOSITORY, type GoldPriceRepositoryPort } from '../../domain/repositories/gold-price.repository.js';

@Injectable()
export class GoldPriceScheduler implements OnModuleInit {
  private readonly logger = new Logger(GoldPriceScheduler.name);

  constructor(
    private readonly fetcher: GoldPriceFetcherService,
    private readonly cache: GoldPriceCacheService,
    @Inject(GOLD_PRICE_REPOSITORY) private readonly repo: GoldPriceRepositoryPort,
  ) {}

  /** هنگام راه‌اندازی سرور، آخرین قیمت ذخیره‌شده را از DB می‌خواند */
  async onModuleInit(): Promise<void> {
    const latest = await this.repo.findLatest();
    if (latest) {
      this.cache.set(latest);
      this.logger.log(
        `Gold price loaded from DB on startup: 18K = ${latest.pricePerGram18k.toLocaleString()} IRR`,
      );
    }
    // در اولین بار، از API هم می‌گیریم تا قیمت تازه باشد
    void this.refresh();
  }

  /** هر ۵ دقیقه یک‌بار — در بک‌گراند، هیچ تأثیری روی request ها ندارد */
  @Cron('*/5 * * * *')
  async refresh(): Promise<void> {
    this.logger.debug('Refreshing gold price from API…');
    try {
      const data = await this.fetcher.fetchFromApi();
      const saved = await this.repo.save(data);
      this.cache.set(saved);
      this.logger.log(
        `Gold price updated [API]: 18K = ${saved.pricePerGram18k.toLocaleString()} | 24K = ${saved.pricePerGram24k.toLocaleString()} IRR`,
      );
    } catch (err) {
      // اگر API در دسترس نباشد، قیمت قدیمی در کش باقی می‌ماند — سایت کند نمی‌شود
      this.logger.warn(`Gold price refresh failed, keeping cached value: ${(err as Error).message}`);
    }
  }
}
