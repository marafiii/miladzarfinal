import { Body, Controller, Get, Post, ServiceUnavailableException } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { GoldPriceCacheService } from '../../../application/services/gold-price-cache.service.js';
import {
  ProductPriceCalculatorService,
} from '../../../application/services/product-price-calculator.service.js';
import { CalculatePriceDto } from '../../dtos/gold-price.dto.js';
import { toApiSuccess } from '../../../../shared/mappers/api-response.mapper.js';

@ApiTags('gold-price')
@Controller('v1/client/gold-price')
export class GoldPriceClientController {
  constructor(
    private readonly cache: GoldPriceCacheService,
    private readonly calculator: ProductPriceCalculatorService,
  ) {}

  /**
   * قیمت لحظه‌ای طلا — پاسخ از کش in-memory، بدون هیچ تأخیری.
   * هر ۵ دقیقه در بک‌گراند به‌روز می‌شود.
   */
  @Get()
  @ApiOperation({
    summary: 'قیمت لحظه‌ای طلا',
    description: 'پاسخ از کش in-memory است — بدون تأخیر، بدون تأثیر روی سرعت سایت.',
  })
  @ApiResponse({
    status: 200,
    description: 'قیمت گرم طلا به تفکیک عیار (ریال)',
    schema: {
      example: {
        data: {
          pricePerGram18k: 2_450_000,
          pricePerGram21k: 2_857_000,
          pricePerGram22k: 2_993_000,
          pricePerGram24k: 3_267_000,
          currency: 'IRR',
          source: 'API',
          updatedAt: '2026-05-17T00:00:00.000Z',
        },
        meta: { status_code: 200, timestamp: '2026-05-17T00:00:00.000Z' },
      },
    },
  })
  getCurrent() {
    const snapshot = this.cache.get();
    if (!snapshot) {
      throw new ServiceUnavailableException('قیمت طلا در حال بارگذاری است. لطفاً دوباره تلاش کنید.');
    }
    return toApiSuccess({
      pricePerGram18k: snapshot.pricePerGram18k,
      pricePerGram21k: snapshot.pricePerGram21k,
      pricePerGram22k: snapshot.pricePerGram22k,
      pricePerGram24k: snapshot.pricePerGram24k,
      currency:        snapshot.currency,
      source:          snapshot.source,
      updatedAt:       snapshot.createdAt,
    });
  }

  /**
   * ماشین‌حساب قیمت محصول — فرانت می‌تواند برای نمایش قیمت به‌روز استفاده کند.
   *
   * فرمول:
   *   goldCost  = goldWeight × pricePerGram(karat)
   *   wageCost  = goldCost × (wagePercent / 100)
   *   finalPrice = (goldCost + wageCost) × (1 + profitMarginPercent / 100)
   */
  @Post('calculate')
  @ApiOperation({
    summary: 'محاسبه قیمت محصول بر اساس وزن و عیار طلا',
    description: `
**مثال:**
- وزن طلا: ۳.۲ گرم
- عیار: ۱۸
- اجرت: ۷٪
- سود فروشنده: ۵٪

پاسخ شامل تفکیک هزینه طلا، اجرت، و قیمت نهایی است.
    `,
  })
  calculatePrice(@Body() dto: CalculatePriceDto) {
    const result = this.calculator.calculate({
      goldWeight:          dto.goldWeight,
      karat:               dto.karat,
      wagePercent:         dto.wagePercent,
      profitMarginPercent: dto.profitMarginPercent ?? 0,
    });

    return toApiSuccess({
      goldWeight:   dto.goldWeight,
      karat:        dto.karat,
      goldCost:     result.goldCost,
      wageCost:     result.wageCost,
      totalCost:    result.totalCost,
      finalPrice:   result.finalPrice,
      currency:     result.currency,
      basedOnPrice: {
        pricePerGram: result.goldSnapshot[
          `pricePerGram${dto.karat}k` as 'pricePerGram18k'
        ],
        source:    result.goldSnapshot.source,
        updatedAt: result.goldSnapshot.createdAt,
      },
    });
  }
}
