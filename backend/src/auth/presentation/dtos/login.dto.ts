import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class LoginWithPhonePasswordDto {
  @ApiProperty({ example: '09121234567' })
  @IsString()
  phone!: string;

  @ApiProperty()
  @IsString()
  @MinLength(6)
  password!: string;
}

export class SendLoginOtpDto {
  @ApiProperty({ example: '09121234567' })
  @IsString()
  phone!: string;
}

export class VerifyLoginOtpDto {
  @ApiProperty({ example: '09121234567' })
  @IsString()
  phone!: string;

  @ApiProperty({ example: '123456' })
  @IsString()
  code!: string;
}
