import { Injectable } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { RegisterWithCredentialsCommand } from '../services/commands/register-with-credentials/register-with-credentials.command.js';

@Injectable()
export class RegisterWithCredentialsUsecase {
  constructor(private readonly commandBus: CommandBus) {}

  execute(username: string, password: string) {
    return this.commandBus.execute(
      new RegisterWithCredentialsCommand(username, password),
    );
  }
}
