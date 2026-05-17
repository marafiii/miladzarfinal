import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsDate,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { DiscountScope, DiscountType } from '../../../discount/domain/models/entities/discount-code.entity.js';

export class CreateDiscountCodeDto {
  // ─── Code ─────────────────────────────────────────────────────────────────
  @ApiPropertyOptional({
    description: 'کد دستی — اگر خالی بماند، یک کد ۶ کاراکتری به‌صورت خودکار تولید می‌شود. محدودیتی در طول ندارد.',
    example: 'NOROUZ1404',
  })
  @IsOptional()
  @IsString()
  @MinLength(1)
  manualCode?: string;

  // ─── Type & Value ─────────────────────────────────────────────────────────
  @ApiProperty({ enum: ['PERCENTAGE'], example: 'PERCENTAGE', description: 'نوع تخفیف' })
  @IsIn(['PERCENTAGE'] as DiscountType[])
  type!: DiscountType;

  @ApiProperty({ example: 20, description: 'مقدار درصد تخفیف (۱ تا ۱۰۰)' })
  @IsInt()
  @Min(1)
  @Max(100)
  value!: number;

  // ─── Scope ────────────────────────────────────────────────────────────────
  @ApiProperty({ enum: ['GENERAL', 'USER_SPECIFIC'], example: 'GENERAL', description: 'نوع کاربرد' })
  @IsIn(['GENERAL', 'USER_SPECIFIC'] as DiscountScope[])
  scope!: DiscountScope;

  @ApiPropertyOptional({ description: 'شناسه کاربر — فقط برای scope = USER_SPECIFIC الزامی است' })
  @ValidateIf((o: CreateDiscountCodeDto) => o.scope === 'USER_SPECIFIC')
  @IsUUID()
  userId?: string;

  // ─── Usage limits ─────────────────────────────────────────────────────────
  @ApiPropertyOptional({ description: 'حداکثر تعداد استفاده کل — null یعنی بی‌نهایت', example: 100 })
  @IsOptional()
  @IsInt()
  @Min(1)
  maxUses?: number;

  @ApiPropertyOptional({ description: 'فعال بودن کد هنگام ایجاد', default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  // ─── Time window ──────────────────────────────────────────────────────────
  @ApiPropertyOptional({ description: 'تاریخ شروع اعتبار (ISO 8601)' })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  startsAt?: Date;

  @ApiPropertyOptional({ description: 'تاریخ انقضا (ISO 8601)' })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  expiresAt?: Date;

  @ApiPropertyOptional({ description: 'توضیحات داخلی', example: 'کد جشنواره نوروز' })
  @IsOptional()
  @IsString()
  description?: string;
}
