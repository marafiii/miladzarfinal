import {
  BadRequestException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import * as bcrypt from 'bcrypt';
import { USER_REPOSITORY } from '../../../../domain/interfaces/user-repository.interface.js';
import type { UserRepositoryPort } from '../../../../domain/interfaces/user-repository.interface.js';
import { USER_PROFILE_REPOSITORY } from '../../../../../user/domain/interfaces/user-profile-repository.interface.js';
import type { UserProfileRepositoryPort } from '../../../../../user/domain/interfaces/user-profile-repository.interface.js';
import { normalizeIranMobile } from '../../../../infrastructure/services/phone-normalizer.js';
import { LoginWithPhonePasswordCommand } from './login-with-phone-password.command.js';

@CommandHandler(LoginWithPhonePasswordCommand)
@Injectable()
export class LoginWithPhonePasswordHandler implements ICommandHandler<
  LoginWithPhonePasswordCommand,
  { userId: string; phone: string | null; username: string | null }
> {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepositoryPort,
    @Inject(USER_PROFILE_REPOSITORY) private readonly profiles: UserProfileRepositoryPort,
  ) {}

  async execute(command: LoginWithPhonePasswordCommand) {
    const phone = normalizeIranMobile(command.phone);
    if (!phone) {
      throw new BadRequestException('شماره موبایل معتبر نیست.');
    }

    let user = await this.users.findByPhone(phone);
    if (!user) {
      user = await this.users.findByUsername(command.phone.trim());
    }
    if (!user) {
      throw new UnauthorizedException('شماره یا رمز عبور اشتباه است.');
    }

    const hash = await this.users.getPasswordHash(user.id);
    if (!hash) {
      throw new UnauthorizedException('رمز عبور برای این حساب تنظیم نشده است.');
    }

    const ok = await bcrypt.compare(command.password, hash);
    if (!ok) {
      throw new UnauthorizedException('شماره یا رمز عبور اشتباه است.');
    }

    await this.profiles.getOrCreateForUser(user.id, user.phone);
    return { userId: user.id, phone: user.phone, username: user.username };
  }
}
