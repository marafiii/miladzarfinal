import { Injectable } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { CompleteRegistrationWithPhoneCommand } from '../services/commands/complete-registration-with-phone/complete-registration-with-phone.command.js';

@Injectable()
export class CompleteRegistrationWithPhoneUsecase {
  constructor(private readonly commandBus: CommandBus) {}

  execute(phone: string, code: string) {
    return this.commandBus.execute(
      new CompleteRegistrationWithPhoneCommand(phone, code),
    );
  }
}
