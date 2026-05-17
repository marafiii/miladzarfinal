import { IsString, Length, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CompleteRegistrationWithPhoneDto {
  @ApiProperty({
    example: '09121234567',
    minLength: 10,
    description: 'شماره موبایل ایرانی',
  })
  @IsString()
  @MinLength(10)
  phone!: string;

  @ApiProperty({
    example: '381920',
    minLength: 6,
    maxLength: 6,
    description: 'کد OTP شش‌رقمی ارسال‌شده به موبایل',
  })
  @IsString()
  @Length(6, 6)
  code!: string;
}
