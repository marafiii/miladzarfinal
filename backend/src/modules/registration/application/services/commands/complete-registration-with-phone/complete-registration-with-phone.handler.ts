import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
} from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import * as bcrypt from 'bcrypt';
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

    const ok = await bcrypt.compare(command.code.trim(), active.codeHash);
    if (!ok) {
      throw new BadRequestException('کد تأیید اشتباه است.');
    }

    await this.otps.consume(active.id);

    const now = new Date();
    const user = await this.users.create({
      phone,
      phoneVerifiedAt: now,
    });

    return { userId: user.id };
  }
}
