import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
} from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { createHash, timingSafeEqual } from 'crypto';
import { OTP_PURPOSE } from '../../../../domain/models/enums/otp-purpose.enum.js';
import { normalizeIranMobile } from '../../../../infrastructure/services/phone-normalizer.js';
import { OTP_VERIFICATION_REPOSITORY } from '../../../../domain/interfaces/otp-verification-repository.interface.js';
import type { OtpVerificationRepositoryPort } from '../../../../domain/interfaces/otp-verification-repository.interface.js';
import { USER_REPOSITORY } from '../../../../domain/interfaces/user-repository.interface.js';
import type { UserRepositoryPort } from '../../../../domain/interfaces/user-repository.interface.js';
import { CompleteRegistrationWithPhoneCommand } from './complete-registration-with-phone.command.js';

@CommandHandler(CompleteRegistrationWithPhoneCommand)
@Injectable()
export class CompleteRegistrationWithPhoneHandler implements ICommandHandler<
  CompleteRegistrationWithPhoneCommand,
  { userId: string }
> {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepositoryPort,
    @Inject(OTP_VERIFICATION_REPOSITORY)
    private readonly otps: OtpVerificationRepositoryPort,
  ) {}

  private static readonly MAX_OTP_ATTEMPTS = 5;

  async execute(
    command: CompleteRegistrationWithPhoneCommand,
  ): Promise<{ userId: string }> {
    const phone = normalizeIranMobile(command.phone);
    if (!phone) {
      throw new BadRequestException('شماره موبایل معتبر نیست.');
    }

    const taken = await this.users.findByPhone(phone);
    if (taken && taken.phoneVerifiedAt) {
      throw new ConflictException('این شماره قبلاً ثبت شده است.');
    }

    const active = await this.otps.findLatestActive(
      phone,
      OTP_PURPOSE.REGISTRATION,
    );
    if (!active) {
      throw new BadRequestException('کد تأیید نامعتبر یا منقضی شده است.');
    }

    if (active.failedAttempts >= CompleteRegistrationWithPhoneHandler.MAX_OTP_ATTEMPTS) {
      throw new BadRequestException(
        'تعداد تلاش‌های ناموفق بیش از حد مجاز است. لطفاً کد جدید درخواست کنید.',
      );
    }

    const inputHash = createHash('sha256').update(command.code.trim()).digest('hex');
    const ok = timingSafeEqual(
      Buffer.from(inputHash, 'hex'),
      Buffer.from(active.codeHash, 'hex'),
    );
    if (!ok) {
      await this.otps.incrementFailedAttempts(active.id);
      throw new BadRequestException('کد تأیید اشتباه است.');
    }

    // مصرف OTP و ایجاد کاربر به‌صورت اتمیک
    const user = await this.users.createWithConsumedOtp(
      { phone, phoneVerifiedAt: new Date() },
      active.id,
    );

    return { userId: user.id };
  }
}
