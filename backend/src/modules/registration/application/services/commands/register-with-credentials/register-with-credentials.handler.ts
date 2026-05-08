import { ConflictException, Inject, Injectable } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import * as bcrypt from 'bcrypt';
import { USER_REPOSITORY } from '../../../../domain/interfaces/user-repository.interface.js';
import type { UserRepositoryPort } from '../../../../domain/interfaces/user-repository.interface.js';
import { RegisterWithCredentialsCommand } from './register-with-credentials.command.js';

@CommandHandler(RegisterWithCredentialsCommand)
@Injectable()
export class RegisterWithCredentialsHandler implements ICommandHandler<
  RegisterWithCredentialsCommand,
  { userId: string }
> {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepositoryPort,
  ) {}

  async execute(
    command: RegisterWithCredentialsCommand,
  ): Promise<{ userId: string }> {
    const existing = await this.users.findByUsername(command.username);
    if (existing) {
      throw new ConflictException('نام کاربری قبلاً ثبت شده است.');
    }
    const passwordHash = await bcrypt.hash(command.password, 10);
    const user = await this.users.create({
      username: command.username,
      passwordHash,
    });
    return { userId: user.id };
  }
}
