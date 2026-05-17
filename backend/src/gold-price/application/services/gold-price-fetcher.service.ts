import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { GoldPriceSnapshot } from '../../domain/models/gold-price.entity.js';

/** پاسخ TGJU API */
interface TgjuResponse {
  current: {
    geram18?: { p: string };
    geram24?: { p: string };
  };
}

/**
 * قیمت گرم طلا را از TGJU API می‌گیرد.
 * URL قابل تنظیم از env است — برای تغییر منبع بدون تغییر کد.
 */
@Injectable()
export class GoldPriceFetcherService {
  private readonly logger = new Logger(GoldPriceFetcherService.name);

  constructor(private readonly config: ConfigService) {}

  async fetchFromApi(): Promise<Omit<GoldPriceSnapshot, 'id' | 'createdAt'>> {
    const url = this.config.get<string>(
      'GOLD_PRICE_API_URL',
      'https://call4.tgju.org/ajax.json',
    );

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8_000);

    try {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = (await res.json()) as TgjuResponse;
      return this.parseResponse(data);
    } catch (err) {
      this.logger.warn(`Gold price API fetch failed: ${(err as Error).message}`);
      throw err;
    } finally {
      clearTimeout(timeout);
    }
  }

  private parseResponse(data: TgjuResponse): Omit<GoldPriceSnapshot, 'id' | 'createdAt'> {
    const parse = (raw: string | undefined): number => {
      if (!raw) throw new Error('Missing price field in API response');
      return parseInt(raw.replace(/,/g, ''), 10);
    };

    const gram18 = parse(data?.current?.geram18?.p);
    const gram24 = parse(data?.current?.geram24?.p);

    // محاسبه ۲۱ و ۲۲ عیار به نسبت از ۲۴ عیار
    const gram22 = Math.round(gram24 * 22 / 24);
    const gram21 = Math.round(gram24 * 21 / 24);

    return {
      source:          'API',
      pricePerGram24k: gram24,
      pricePerGram22k: gram22,
      pricePerGram21k: gram21,
      pricePerGram18k: gram18,
      currency:        'IRR',
      note:            null,
    };
  }
}
