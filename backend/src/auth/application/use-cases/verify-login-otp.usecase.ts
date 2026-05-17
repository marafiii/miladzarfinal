import { Injectable } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { VerifyLoginOtpCommand } from '../services/commands/verify-login-otp/verify-login-otp.command.js';

@Injectable()
export class VerifyLoginOtpUsecase {
  constructor(private readonly commandBus: CommandBus) {}

  execute(phone: string, code: string) {
    return this.commandBus.execute(new VerifyLoginOtpCommand(phone, code));
  }
}
