import { IsString, MinLength, MaxLength, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterWithCredentialsDto {
  @ApiProperty({
    example: 'john_doe',
    minLength: 3,
    maxLength: 64,
    description: 'نام کاربری (حروف انگلیسی، اعداد، نقطه، خط تیره)',
  })
  @IsString()
  @MinLength(3)
  @MaxLength(64)
  @Matches(/^[a-zA-Z0-9._-]+$/, {
    message: 'username_format',
  })
  username!: string;

  @ApiProperty({
    example: 'P@ssw0rd!',
    minLength: 8,
    maxLength: 128,
    description: 'رمز عبور',
  })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password!: string;
}
