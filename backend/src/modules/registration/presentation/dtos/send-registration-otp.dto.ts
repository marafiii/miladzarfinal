import { IsString, MinLength } from 'class-validator';

export class SendRegistrationOtpDto {
  @IsString()
  @MinLength(10)
  phone!: string;
}
