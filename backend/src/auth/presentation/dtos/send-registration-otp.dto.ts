import { IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SendRegistrationOtpDto {
  @ApiProperty({
    example: '09121234567',
    minLength: 10,
    description: 'شماره موبایل ایرانی',
  })
  @IsString()
  @MinLength(10)
  phone!: string;
}
