import { Injectable } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { SendLoginOtpCommand } from '../services/commands/send-login-otp/send-login-otp.command.js';

@Injectable()
export class SendLoginOtpUsecase {
  constructor(private readonly commandBus: CommandBus) {}

  execute(phone: string) {
    return this.commandBus.execute(new SendLoginOtpCommand(phone));
  }
}
