import { IsIn, IsInt, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class SetManualGoldPriceDto {
  @ApiProperty({
    description: 'قیمت گرم طلای ۲۴ عیار (ریال)',
    example: 3_200_000,
  })
  @IsNumber() @Min(1) @Type(() => Number)
  pricePerGram24k!: number;

  @ApiPropertyOptional({
    description: 'قیمت گرم طلای ۱۸ عیار — اگر وارد نشود نسبت ۱۸/۲۴ از ۲۴ عیار محاسبه می‌شود',
    example: 2_400_000,
  })
  @IsOptional() @IsNumber() @Min(1) @Type(() => Number)
  pricePerGram18k?: number;

  @ApiPropertyOptional({ example: 'تنظیم دستی جهت مناسبت نوروز' })
  @IsOptional() @IsString()
  note?: string;
}

export class CalculatePriceDto {
  @ApiProperty({ description: 'وزن طلا به گرم', example: 3.2 })
  @IsNumber() @Min(0.001) @Type(() => Number)
  goldWeight!: number;

  @ApiProperty({ description: 'عیار طلا', enum: [18, 21, 22, 24], example: 18 })
  @IsIn([18, 21, 22, 24])
  @Type(() => Number)
  karat!: 18 | 21 | 22 | 24;

  @ApiProperty({ description: 'درصد اجرت', example: 7 })
  @IsNumber() @Min(0) @Type(() => Number)
  wagePercent!: number;

  @ApiPropertyOptional({ description: 'درصد سود فروشنده', example: 5 })
  @IsOptional() @IsNumber() @Min(0) @Type(() => Number)
  profitMarginPercent?: number;
}
