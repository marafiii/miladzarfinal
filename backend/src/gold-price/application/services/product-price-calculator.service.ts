import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { GoldPriceCacheService } from './gold-price-cache.service.js';
import { priceForKarat, type GoldPriceSnapshot } from '../../domain/models/gold-price.entity.js';

export interface DynamicPriceInput {
  goldWeight:         number;          // گرم — وزن طلای خالص محصول
  karat:              18 | 21 | 22 | 24;
  wagePercent:        number;          // درصد اجرت
  profitMarginPercent: number;         // درصد سود فروشنده
}

export interface DynamicPriceResult {
  goldCost:     number;   // ارزش طلا (وزن × قیمت گرم)
  wageCost:     number;   // هزینه اجرت
  totalCost:    number;   // هزینه پایه
  finalPrice:   number;   // قیمت نهایی با سود
  currency:     string;
  goldSnapshot: GoldPriceSnapshot;
}

/**
 * فرمول قیمت‌گذاری پویا برای زیورآلات:
 *
 *   goldCost  = goldWeight × pricePerGram(karat)
 *   wageCost  = goldCost × (wagePercent / 100)
 *   totalCost = goldCost + wageCost
 *   finalPrice = totalCost × (1 + profitMarginPercent / 100)
 */
@Injectable()
export class ProductPriceCalculatorService {
  constructor(private readonly cache: GoldPriceCacheService) {}

  calculate(input: DynamicPriceInput): DynamicPriceResult {
    const snapshot = this.cache.get();
    if (!snapshot) {
      throw new ServiceUnavailableException(
        'قیمت طلا هنوز بارگذاری نشده است. لطفاً چند لحظه صبر کنید.',
      );
    }

    const pricePerGram = priceForKarat(snapshot, input.karat);
    const goldCost     = Math.round(input.goldWeight * pricePerGram);
    const wageCost     = Math.round(goldCost * (input.wagePercent / 100));
    const totalCost    = goldCost + wageCost;
    const finalPrice   = Math.round(totalCost * (1 + input.profitMarginPercent / 100));

    return {
      goldCost,
      wageCost,
      totalCost,
      finalPrice,
      currency:     snapshot.currency,
      goldSnapshot: snapshot,
    };
  }

  /** وقتی قیمت آماده نیست null برمی‌گرداند — برای لیست محصولات */
  tryCalculate(input: DynamicPriceInput): DynamicPriceResult | null {
    try { return this.calculate(input); }
    catch { return null; }
  }
}
