import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
} from '@nestjs/common';
import {
  CheckPhoneAvailabilityUsecase,
  CompleteRegistrationWithPhoneUsecase,
  RegisterWithCredentialsUsecase,
  SendRegistrationOtpUsecase,
} from '../../../application/use-cases/index.js';
import { toApiSuccess } from '../../mappers/api-response.mapper.js';
import {
  CompleteRegistrationWithPhoneDto,
  RegisterWithCredentialsDto,
  SendRegistrationOtpDto,
} from '../../dtos/index.js';

@Controller('v1/client/registration')
export class RegistrationClientController {
  constructor(
    private readonly registerWithCredentials: RegisterWithCredentialsUsecase,
    private readonly sendRegistrationOtp: SendRegistrationOtpUsecase,
    private readonly completeRegistrationWithPhone: CompleteRegistrationWithPhoneUsecase,
    private readonly checkPhoneAvailability: CheckPhoneAvailabilityUsecase,
  ) {}

  @Post('credentials')
  @HttpCode(HttpStatus.CREATED)
  async registerCredentials(@Body() dto: RegisterWithCredentialsDto) {
    const result = await this.registerWithCredentials.execute(
      dto.username,
      dto.password,
    );
    return toApiSuccess(result, HttpStatus.CREATED);
  }

  @Post('otp/send')
  @HttpCode(HttpStatus.OK)
  async sendOtp(@Body() dto: SendRegistrationOtpDto) {
    const result = await this.sendRegistrationOtp.execute(dto.phone);
    return toApiSuccess(result);
  }

  @Post('otp/verify')
  @HttpCode(HttpStatus.CREATED)
  async verifyOtp(@Body() dto: CompleteRegistrationWithPhoneDto) {
    const result = await this.completeRegistrationWithPhone.execute(
      dto.phone,
      dto.code,
    );
    return toApiSuccess(result, HttpStatus.CREATED);
  }

  @Get('phone-availability')
  async phoneAvailability(@Query('phone') phone: string) {
    const result = await this.checkPhoneAvailability.execute(phone ?? '');
    return toApiSuccess(result);
  }
}
