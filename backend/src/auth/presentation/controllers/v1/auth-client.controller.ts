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
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import {
  CheckPhoneAvailabilityUsecase,
  CompleteRegistrationWithPhoneUsecase,
  LoginWithPhonePasswordUsecase,
  RegisterWithCredentialsUsecase,
  SendLoginOtpUsecase,
  SendRegistrationOtpUsecase,
  VerifyLoginOtpUsecase,
} from '../../../application/use-cases/index.js';
import { toApiSuccess } from '../../../../shared/mappers/api-response.mapper.js';
import {
  CompleteRegistrationWithPhoneDto,
  LoginWithPhonePasswordDto,
  RegisterWithCredentialsDto,
  SendLoginOtpDto,
  SendRegistrationOtpDto,
  VerifyLoginOtpDto,
} from '../../dtos/index.js';
import {
  CheckPhoneAvailabilityResponseOpenapi,
  CompleteRegistrationWithPhoneResponseOpenapi,
  RegisterWithCredentialsResponseOpenapi,
  SendRegistrationOtpResponseOpenapi,
} from '../../openapis/index.js';

@ApiTags('auth')
@Controller('v1/client/auth')
export class AuthClientController {
  constructor(
    private readonly registerWithCredentials: RegisterWithCredentialsUsecase,
    private readonly sendRegistrationOtp: SendRegistrationOtpUsecase,
    private readonly completeRegistrationWithPhone: CompleteRegistrationWithPhoneUsecase,
    private readonly checkPhoneAvailability: CheckPhoneAvailabilityUsecase,
    private readonly loginWithPhonePassword: LoginWithPhonePasswordUsecase,
    private readonly sendLoginOtpUc: SendLoginOtpUsecase,
    private readonly verifyLoginOtpUc: VerifyLoginOtpUsecase,
  ) {}

  @Post('login/password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'ورود با شماره موبایل و رمز عبور' })
  async loginPassword(@Body() dto: LoginWithPhonePasswordDto) {
    const result = await this.loginWithPhonePassword.execute(dto.phone, dto.password);
    return toApiSuccess({
      id: result.userId,
      phone: result.phone,
      username: result.username,
    });
  }

  @Post('login/otp/send')
  @HttpCode(HttpStatus.OK)
  @Throttle({ otp: { ttl: 600_000, limit: 5 } })
  @ApiOperation({ summary: 'ارسال کد OTP برای ورود' })
  async sendLoginOtp(@Body() dto: SendLoginOtpDto) {
    const result = await this.sendLoginOtpUc.execute(dto.phone);
    return toApiSuccess(result);
  }

  @Post('login/otp/verify')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'ورود با کد OTP' })
  async verifyLoginOtp(@Body() dto: VerifyLoginOtpDto) {
    const result = await this.verifyLoginOtpUc.execute(dto.phone, dto.code);
    return toApiSuccess({
      id: result.userId,
      phone: result.phone,
      username: result.username,
    });
  }

  @Post('credentials')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'ثبت‌نام با نام کاربری و رمز عبور' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'کاربر با موفقیت ایجاد شد',
    type: RegisterWithCredentialsResponseOpenapi,
  })
  @ApiResponse({ status: HttpStatus.CONFLICT, description: 'نام کاربری قبلاً ثبت شده است' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'داده‌های ورودی نامعتبر' })
  async registerCredentials(@Body() dto: RegisterWithCredentialsDto) {
    const result = await this.registerWithCredentials.execute(
      dto.username,
      dto.password,
    );
    return toApiSuccess(result, HttpStatus.CREATED);
  }

  @Post('otp/send')
  @HttpCode(HttpStatus.OK)
  @Throttle({ otp: { ttl: 600_000, limit: 5 } })
  @ApiOperation({ summary: 'ارسال کد OTP به شماره موبایل' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'OTP با موفقیت ارسال شد',
    type: SendRegistrationOtpResponseOpenapi,
  })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'شماره موبایل نامعتبر' })
  @ApiResponse({ status: HttpStatus.CONFLICT, description: 'این شماره قبلاً ثبت شده است' })
  async sendOtp(@Body() dto: SendRegistrationOtpDto) {
    const result = await this.sendRegistrationOtp.execute(dto.phone);
    return toApiSuccess(result);
  }

  @Post('otp/verify')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'تأیید OTP و تکمیل ثبت‌نام با شماره موبایل' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'شماره تأیید شد و کاربر ایجاد گردید',
    type: CompleteRegistrationWithPhoneResponseOpenapi,
  })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'کد نامعتبر، منقضی‌شده یا اشتباه' })
  @ApiResponse({ status: HttpStatus.CONFLICT, description: 'این شماره قبلاً ثبت شده است' })
  async verifyOtp(@Body() dto: CompleteRegistrationWithPhoneDto) {
    const result = await this.completeRegistrationWithPhone.execute(
      dto.phone,
      dto.code,
    );
    return toApiSuccess(result, HttpStatus.CREATED);
  }

  @Get('phone-availability')
  @ApiOperation({ summary: 'بررسی در دسترس بودن شماره موبایل برای ثبت‌نام' })
  @ApiQuery({ name: 'phone', example: '09121234567', description: 'شماره موبایل ایرانی' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'نتیجه بررسی در دسترس بودن شماره',
    type: CheckPhoneAvailabilityResponseOpenapi,
  })
  async phoneAvailability(@Query('phone') phone: string) {
    const result = await this.checkPhoneAvailability.execute(phone ?? '');
    return toApiSuccess(result);
  }
}
