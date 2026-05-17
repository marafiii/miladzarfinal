import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
} from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { createHash } from 'crypto';
import { OTP_PURPOSE } from '../../../../domain/models/enums/otp-purpose.enum.js';
import { OTP_VERIFICATION_REPOSITORY } from '../../../../domain/interfaces/otp-verification-repository.interface.js';
import type { OtpVerificationRepositoryPort } from '../../../../domain/interfaces/otp-verification-repository.interface.js';
import { normalizeIranMobile } from '../../../../infrastructure/services/phone-normalizer.js';
import { USER_REPOSITORY } from '../../../../domain/interfaces/user-repository.interface.js';
import type { UserRepositoryPort } from '../../../../domain/interfaces/user-repository.interface.js';
import { SMS_DRIVER } from '../../../../domain/interfaces/sms-driver.interface.js';
import type { SmsDriverPort } from '../../../../domain/interfaces/sms-driver.interface.js';
import { SendRegistrationOtpCommand } from './send-registration-otp.command.js';

@CommandHandler(SendRegistrationOtpCommand)
@Injectable()
export class SendRegistrationOtpHandler implements ICommandHandler<
  SendRegistrationOtpCommand,
  { sent: true }
> {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepositoryPort,
    @Inject(OTP_VERIFICATION_REPOSITORY)
    private readonly otps: OtpVerificationRepositoryPort,
    @Inject(SMS_DRIVER) private readonly sms: SmsDriverPort,
  ) {}

  async execute(command: SendRegistrationOtpCommand): Promise<{ sent: true }> {
    const phone = normalizeIranMobile(command.phone);
    if (!phone) {
      throw new BadRequestException('شماره موبایل معتبر نیست.');
    }

    const existingUser = await this.users.findByPhone(phone);
    if (existingUser && existingUser.phoneVerifiedAt) {
      throw new ConflictException('این شماره قبلاً ثبت شده است.');
    }

    const code = this.generateOtpCode();
    const codeHash = createHash('sha256').update(code).digest('hex');
    const expiresAt = new Date(Date.now() + 2 * 60 * 1000);

    await this.otps.create(
      phone,
      codeHash,
      expiresAt,
      OTP_PURPOSE.REGISTRATION,
    );
    await this.sms.sendOtp(phone, code);

    return { sent: true };
  }

  private generateOtpCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }
}
