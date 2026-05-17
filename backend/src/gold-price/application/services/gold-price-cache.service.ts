import { Injectable, Logger } from '@nestjs/common';
import type { GoldPriceSnapshot } from '../../domain/models/gold-price.entity.js';

/**
 * In-memory cache برای قیمت طلا.
 * هر درخواست API از اینجا می‌خواند — بدون تأخیر، بدون query دیتابیس.
 * Scheduler هر ۵ دقیقه مقدار را به‌روز می‌کند.
 */
@Injectable()
export class GoldPriceCacheService {
  private readonly logger = new Logger(GoldPriceCacheService.name);
  private snapshot: GoldPriceSnapshot | null = null;
  private lastUpdatedAt: Date | null = null;

  /** قیمت فعلی از کش — اگر هنوز بارگذاری نشده null برمی‌گرداند */
  get(): GoldPriceSnapshot | null {
    return this.snapshot;
  }

  /** به‌روزرسانی کش توسط Scheduler یا admin override */
  set(snapshot: GoldPriceSnapshot): void {
    this.snapshot = snapshot;
    this.lastUpdatedAt = new Date();
    this.logger.debug(
      `Gold price cached [${snapshot.source}]: 18K = ${snapshot.pricePerGram18k.toLocaleString()} IRR`,
    );
  }

  /** وضعیت کش */
  status(): { hasCached: boolean; lastUpdatedAt: Date | null; source: string | null } {
    return {
      hasCached:     this.snapshot !== null,
      lastUpdatedAt: this.lastUpdatedAt,
      source:        this.snapshot?.source ?? null,
    };
  }
}
