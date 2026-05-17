import { Body, Controller, Get, HttpCode, HttpStatus, Inject, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
  ApplyDiscountCodeUsecase,
  ValidateDiscountCodeUsecase,
} from '../../../application/use-cases/index.js';
import { ApplyDiscountCodeDto } from '../../dtos/apply-discount-code.dto.js';
import { toApiSuccess } from '../../../../shared/mappers/api-response.mapper.js';
import {
  DISCOUNT_CODE_REPOSITORY,
  type DiscountCodeRepositoryPort,
} from '../../../domain/interfaces/discount-code-repository.interface.js';

@ApiTags('discount-client')
@Controller('v1/client/discount-codes')
export class DiscountClientController {
  constructor(
    private readonly validateCode: ValidateDiscountCodeUsecase,
    private readonly applyCode:    ApplyDiscountCodeUsecase,
    @Inject(DISCOUNT_CODE_REPOSITORY)
    private readonly discountRepo: DiscountCodeRepositoryPort,
  ) {}

  /**
   * بررسی اعتبار کد تخفیف بدون اعمال آن.
   * می‌توان قبل از ثبت سفارش فراخوانی کرد.
   */
  @Get('validate')
  @ApiOperation({
    summary: 'بررسی اعتبار کد تخفیف',
    description: 'بدون اعمال — فقط بررسی می‌کند آیا کد معتبر است و چقدر تخفیف می‌دهد.',
  })
  @ApiQuery({ name: 'code',   required: true,  example: 'ABC123' })
  @ApiQuery({ name: 'userId', required: true,  description: 'شناسه کاربر برای بررسی کدهای اختصاصی' })
  @ApiResponse({ status: 200 })
  async validate(
    @Query('code')   code: string,
    @Query('userId') userId: string,
  ) {
    const result = await this.validateCode.execute(code, userId);
    return toApiSuccess(result);
  }

  /**
   * اعمال کد تخفیف — تعداد استفاده را یک واحد بالا می‌برد.
   * باید دقیقاً یک‌بار در زمان نهایی‌شدن سفارش فراخوانی شود.
   */
  @Post('apply')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'اعمال کد تخفیف',
    description: 'شمارنده استفاده را افزایش می‌دهد. هر کاربر می‌تواند یک کد را فقط یک‌بار اعمال کند.',
  })
  @ApiResponse({ status: 200,  description: 'کد اعمال شد' })
  @ApiResponse({ status: 400,  description: 'کد نامعتبر یا منقضی' })
  @ApiResponse({ status: 409,  description: 'قبلاً استفاده شده' })
  async apply(@Body() dto: ApplyDiscountCodeDto) {
    const result = await this.applyCode.execute(dto.code, dto.userId);
    return toApiSuccess(result);
  }

  @Get('uses')
  @ApiOperation({ summary: 'تاریخچه استفاده از کدهای تخفیف کاربر' })
  @ApiQuery({ name: 'userId', required: true })
  async listUses(@Query('userId') userId: string) {
    const items = await this.discountRepo.listUsesByUser(userId);
    return toApiSuccess(items);
  }
}
