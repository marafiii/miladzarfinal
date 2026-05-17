import { Injectable } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { LoginWithPhonePasswordCommand } from '../services/commands/login-with-phone-password/login-with-phone-password.command.js';

@Injectable()
export class LoginWithPhonePasswordUsecase {
  constructor(private readonly commandBus: CommandBus) {}

  execute(phone: string, password: string) {
    return this.commandBus.execute(new LoginWithPhonePasswordCommand(phone, password));
  }
}
