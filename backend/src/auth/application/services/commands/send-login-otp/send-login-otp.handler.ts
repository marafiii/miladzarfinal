import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { createHash } from 'crypto';
import { OTP_PURPOSE } from '../../../../domain/models/enums/otp-purpose.enum.js';
import { OTP_VERIFICATION_REPOSITORY } from '../../../../domain/interfaces/otp-verification-repository.interface.js';
import type { OtpVerificationRepositoryPort } from '../../../../domain/interfaces/otp-verification-repository.interface.js';
import { USER_REPOSITORY } from '../../../../domain/interfaces/user-repository.interface.js';
import type { UserRepositoryPort } from '../../../../domain/interfaces/user-repository.interface.js';
import { SMS_DRIVER } from '../../../../domain/interfaces/sms-driver.interface.js';
import type { SmsDriverPort } from '../../../../domain/interfaces/sms-driver.interface.js';
import { normalizeIranMobile } from '../../../../infrastructure/services/phone-normalizer.js';
import { SendLoginOtpCommand } from './send-login-otp.command.js';

@CommandHandler(SendLoginOtpCommand)
@Injectable()
export class SendLoginOtpHandler implements ICommandHandler<SendLoginOtpCommand, { sent: true }> {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepositoryPort,
    @Inject(OTP_VERIFICATION_REPOSITORY)
    private readonly otps: OtpVerificationRepositoryPort,
    @Inject(SMS_DRIVER) private readonly sms: SmsDriverPort,
  ) {}

  async execute(command: SendLoginOtpCommand): Promise<{ sent: true }> {
    const phone = normalizeIranMobile(command.phone);
    if (!phone) {
      throw new BadRequestException('شماره موبایل معتبر نیست.');
    }

    const user = await this.users.findByPhone(phone);
    if (!user?.phoneVerifiedAt) {
      throw new NotFoundException('کاربری با این شماره یافت نشد.');
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const codeHash = createHash('sha256').update(code).digest('hex');
    const expiresAt = new Date(Date.now() + 2 * 60 * 1000);

    await this.otps.create(phone, codeHash, expiresAt, OTP_PURPOSE.LOGIN);
    await this.sms.sendOtp(phone, code);

    return { sent: true };
  }
}
