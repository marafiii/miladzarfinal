import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseBoolPipe,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  CreateDiscountCodeUsecase,
  DeactivateDiscountCodeUsecase,
  ListDiscountCodesUsecase,
} from '../../../application/use-cases/index.js';
import { CreateDiscountCodeDto } from '../../dtos/create-discount-code.dto.js';
import { toApiSuccess } from '../../../../shared/mappers/api-response.mapper.js';
import type { DiscountScope } from '../../../domain/models/entities/discount-code.entity.js';

@ApiTags('discount-internal')
@Controller('v1/internal/discount-codes')
export class DiscountInternalController {
  constructor(
    private readonly createCode:     CreateDiscountCodeUsecase,
    private readonly deactivateCode: DeactivateDiscountCodeUsecase,
    private readonly listCodes:      ListDiscountCodesUsecase,
  ) {}

  // ─── Create (manual or auto-generate) ─────────────────────────────────────
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'ایجاد کد تخفیف',
    description: 'اگر manualCode خالی باشد، یک کد ۶ کاراکتری به‌صورت خودکار تولید می‌شود.',
  })
  @ApiResponse({ status: 201, description: 'کد تخفیف ایجاد شد' })
  @ApiResponse({ status: 400, description: 'داده‌های نامعتبر' })
  @ApiResponse({ status: 409, description: 'کد تخفیف تکراری است' })
  async create(@Body() dto: CreateDiscountCodeDto) {
    const entity = await this.createCode.execute({
      type:        dto.type,
      value:       dto.value,
      scope:       dto.scope,
      manualCode:  dto.manualCode  ?? null,
      userId:      dto.userId      ?? null,
      maxUses:     dto.maxUses     ?? null,
      isActive:    dto.isActive    ?? true,
      startsAt:    dto.startsAt    ?? null,
      expiresAt:   dto.expiresAt   ?? null,
      description: dto.description ?? null,
    });
    return toApiSuccess(entity, HttpStatus.CREATED);
  }

  // ─── List ─────────────────────────────────────────────────────────────────
  @Get()
  @ApiOperation({ summary: 'لیست تمام کدهای تخفیف' })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean })
  @ApiQuery({ name: 'scope',    required: false, enum: ['GENERAL', 'USER_SPECIFIC'] })
  @ApiQuery({ name: 'limit',    required: false, type: Number, example: 50 })
  @ApiQuery({ name: 'offset',   required: false, type: Number, example: 0  })
  async list(
    @Query('isActive') isActive?: string,
    @Query('scope')    scope?: DiscountScope,
    @Query('limit')    limit = '50',
    @Query('offset')   offset = '0',
  ) {
    const activeFilter = isActive !== undefined
      ? isActive === 'true'
      : undefined;

    const result = await this.listCodes.execute(
      activeFilter, scope,
      parseInt(limit), parseInt(offset),
    );
    return toApiSuccess(result);
  }

  // ─── Deactivate ────────────────────────────────────────────────────────────
  @Delete(':id/deactivate')
  @ApiOperation({ summary: 'غیرفعال کردن کد تخفیف' })
  @ApiResponse({ status: 200, description: 'غیرفعال شد' })
  async deactivate(@Param('id') id: string) {
    await this.deactivateCode.execute(id);
    return toApiSuccess({ deactivated: true });
  }
}
