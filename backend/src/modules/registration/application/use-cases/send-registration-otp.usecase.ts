import { Injectable } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { SendRegistrationOtpCommand } from '../services/commands/send-registration-otp/send-registration-otp.command.js';

@Injectable()
export class SendRegistrationOtpUsecase {
  constructor(private readonly commandBus: CommandBus) {}

  execute(phone: string) {
    return this.commandBus.execute(new SendRegistrationOtpCommand(phone));
  }
}
