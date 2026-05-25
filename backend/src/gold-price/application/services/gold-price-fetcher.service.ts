import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { GoldPriceSnapshot } from '../../domain/models/gold-price.entity.js';

// ─── RateBox API ────────────────────────────────────────────────────────────

interface RateBoxItem {
  slug:  string;
  t:     string;   // عنوان فارسی
  p:     string;   // قیمت (ریال با کاما)  مثال: "3,456,789"
  d:     string;   // تغییر روزانه
  dt:    string;   // تاریخ/ساعت آخرین به‌روزرسانی
}

interface RateBoxResponse {
  data: RateBoxItem[];
}

// slugهای ارسالی از API
const SLUG_18K = 'gold18';
const SLUG_24K = 'gold24';
const SLUG_21K = 'gold21';
const SLUG_22K = 'gold22';

// ─── TGJU API (legacy / fallback) ──────────────────────────────────────────

interface TgjuResponse {
  current: {
    geram18?: { p: string };
    geram24?: { p: string };
  };
}

// ─── Parser helpers ─────────────────────────────────────────────────────────

function parseRial(raw: string | undefined): number {
  if (!raw) throw new Error('فیلد قیمت موجود نیست.');
  const n = parseInt(raw.replace(/,/g, ''), 10);
  if (isNaN(n) || n <= 0) throw new Error(`قیمت غیرمعتبر: ${raw}`);
  return n;
}

// ─── Service ────────────────────────────────────────────────────────────────

/**
 * دریافت قیمت گرم طلا از RateBox یا TGJU.
 *
 * متغیرهای env:
 *   GOLD_PRICE_PROVIDER   = "ratebox" | "tgju"         (پیش‌فرض: ratebox)
 *   RATEBOX_TOKEN         = توکن API رِیت‌باکس
 *   GOLD_PRICE_API_URL    = URL سفارشی (اختیاری، پیش‌فرض بر اساس provider)
 */
@Injectable()
export class GoldPriceFetcherService {
  private readonly logger = new Logger(GoldPriceFetcherService.name);

  constructor(private readonly config: ConfigService) {}

  async fetchFromApi(): Promise<Omit<GoldPriceSnapshot, 'id' | 'createdAt'>> {
    const provider = this.config
      .get<string>('GOLD_PRICE_PROVIDER', 'ratebox')
      .toLowerCase();

    if (provider === 'ratebox') {
      return this.fetchRateBox();
    }
    return this.fetchTgju();
  }

  // ─── RateBox ──────────────────────────────────────────────────────────────

  private async fetchRateBox(): Promise<Omit<GoldPriceSnapshot, 'id' | 'createdAt'>> {
    const token = this.config.get<string>('RATEBOX_TOKEN', '');
    if (!token) throw new Error('RATEBOX_TOKEN در env تنظیم نشده است.');

    const customUrl = this.config.get<string>('GOLD_PRICE_API_URL', '');
    const url = customUrl || `https://api.ratebox.ir/apijsonv2.php?token=${token}`;

    const data = await this.request<RateBoxResponse>(url);

    if (!Array.isArray(data.data)) {
      throw new Error('پاسخ RateBox ساختار data[] معتبر ندارد.');
    }

    const find = (slug: string): RateBoxItem | undefined =>
      data.data.find((item) => item.slug === slug);

    const item18 = find(SLUG_18K);
    if (!item18) {
      throw new Error(`slug "${SLUG_18K}" در پاسخ RateBox یافت نشد.`);
    }

    const gram18 = parseRial(item18.p);

    // اگر ۲۴ عیار مستقیماً در API باشد از آن استفاده می‌کنیم، وگرنه محاسبه می‌کنیم
    const item24 = find(SLUG_24K);
    const gram24 = item24 ? parseRial(item24.p) : Math.round((gram18 * 24) / 18);

    const item22 = find(SLUG_22K);
    const gram22 = item22 ? parseRial(item22.p) : Math.round((gram24 * 22) / 24);

    const item21 = find(SLUG_21K);
    const gram21 = item21 ? parseRial(item21.p) : Math.round((gram24 * 21) / 24);

    this.logger.debug(
      `RateBox → 18K: ${gram18.toLocaleString()} | 24K: ${gram24.toLocaleString()} IRR`,
    );

    return {
      source:          'API',
      pricePerGram18k: gram18,
      pricePerGram21k: gram21,
      pricePerGram22k: gram22,
      pricePerGram24k: gram24,
      currency:        'IRR',
      note:            `RateBox · ${item18.dt ?? ''}`.trim(),
    };
  }

  // ─── TGJU (legacy fallback) ───────────────────────────────────────────────

  private async fetchTgju(): Promise<Omit<GoldPriceSnapshot, 'id' | 'createdAt'>> {
    const url = this.config.get<string>(
      'GOLD_PRICE_API_URL',
      'https://call4.tgju.org/ajax.json',
    );

    const data = await this.request<TgjuResponse>(url);

    const parse = (raw: string | undefined): number => parseRial(raw);
    const gram18 = parse(data?.current?.geram18?.p);
    const gram24 = parse(data?.current?.geram24?.p);
    const gram22 = Math.round((gram24 * 22) / 24);
    const gram21 = Math.round((gram24 * 21) / 24);

    this.logger.debug(
      `TGJU → 18K: ${gram18.toLocaleString()} | 24K: ${gram24.toLocaleString()} IRR`,
    );

    return {
      source:          'API',
      pricePerGram18k: gram18,
      pricePerGram21k: gram21,
      pricePerGram22k: gram22,
      pricePerGram24k: gram24,
      currency:        'IRR',
      note:            null,
    };
  }

  // ─── HTTP helper ──────────────────────────────────────────────────────────

  private async request<T>(url: string): Promise<T> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);

    try {
      const res = await fetch(url, {
        signal: controller.signal,
        headers: { 'Accept': 'application/json' },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status} از ${url}`);
      return (await res.json()) as T;
    } catch (err) {
      this.logger.warn(`Gold price fetch error: ${(err as Error).message}`);
      throw err;
    } finally {
      clearTimeout(timeout);
    }
  }
}
