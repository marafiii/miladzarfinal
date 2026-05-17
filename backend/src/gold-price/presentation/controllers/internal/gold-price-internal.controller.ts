import {
  Body, Controller, Get, HttpCode, HttpStatus, Inject,
  Param, ParseIntPipe, Post,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { GOLD_PRICE_REPOSITORY, type GoldPriceRepositoryPort } from '../../../domain/repositories/gold-price.repository.js';
import { GoldPriceCacheService } from '../../../application/services/gold-price-cache.service.js';
import { GoldPriceScheduler } from '../../../infrastructure/schedulers/gold-price.scheduler.js';
import { SetManualGoldPriceDto } from '../../dtos/gold-price.dto.js';
import { toApiSuccess } from '../../../../shared/mappers/api-response.mapper.js';

@ApiTags('gold-price-internal')
@Controller('v1/internal/gold-price')
export class GoldPriceInternalController {
  constructor(
    @Inject(GOLD_PRICE_REPOSITORY) private readonly repo: GoldPriceRepositoryPort,
    private readonly cache: GoldPriceCacheService,
    private readonly scheduler: GoldPriceScheduler,
  ) {}

  // ─── خواندن وضعیت ──────────────────────────────────────────────────────────

  @Get('current')
  @ApiOperation({ summary: 'قیمت فعلی طلا (از کش — بدون تأخیر)' })
  getCurrent() {
    return toApiSuccess({
      price:  this.cache.get(),
      status: this.cache.status(),
    });
  }

  @Get('history/:limit')
  @ApiOperation({ summary: 'تاریخچه قیمت‌های ذخیره‌شده' })
  async getHistory(@Param('limit', ParseIntPipe) limit: number) {
    const history = await this.repo.findHistory(Math.min(limit, 200));
    return toApiSuccess(history);
  }

  // ─── ثبت قیمت دستی ────────────────────────────────────────────────────────

  @Post('manual')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'ثبت قیمت دستی توسط ادمین',
    description: `قیمت وارد‌شده بلافاصله در کش جایگزین می‌شود.
در صورت عدم وارد کردن \`pricePerGram18k\`، به نسبت ۱۸/۲۴ از ۲۴ عیار محاسبه می‌شود.`,
  })
  async setManual(@Body() dto: SetManualGoldPriceDto) {
    const gram24 = dto.pricePerGram24k;
    const gram18 = dto.pricePerGram18k ?? Math.round(gram24 * 18 / 24);
    const gram22 = Math.round(gram24 * 22 / 24);
    const gram21 = Math.round(gram24 * 21 / 24);

    const saved = await this.repo.save({
      source:          'MANUAL',
      pricePerGram24k: gram24,
      pricePerGram22k: gram22,
      pricePerGram21k: gram21,
      pricePerGram18k: gram18,
      currency:        'IRR',
      note:            dto.note ?? null,
    });

    this.cache.set(saved);
    return toApiSuccess(saved, HttpStatus.CREATED);
  }

  // ─── دریافت فوری از API (بدون انتظار تا ۵ دقیقه) ─────────────────────────

  @Post('refresh')
  @ApiOperation({ summary: 'به‌روزرسانی فوری قیمت از API (بدون انتظار تا cron)' })
  async forceRefresh() {
    await this.scheduler.refresh();
    return toApiSuccess({
      price:  this.cache.get(),
      status: this.cache.status(),
    });
  }
}
