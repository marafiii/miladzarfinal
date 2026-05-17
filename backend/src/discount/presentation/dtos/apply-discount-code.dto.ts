import { IsString, IsUUID, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ApplyDiscountCodeDto {
  @ApiProperty({ example: 'ABC123', description: 'کد تخفیف' })
  @IsString()
  @MinLength(1)
  code!: string;

  @ApiProperty({ example: 'uuid-of-user', description: 'شناسه کاربر درخواست‌دهنده' })
  @IsUUID()
  userId!: string;
}
