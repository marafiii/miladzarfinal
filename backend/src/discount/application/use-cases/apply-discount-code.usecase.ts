import { Injectable } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { ApplyDiscountCodeCommand } from '../services/commands/apply-discount-code/apply-discount-code.command.js';

@Injectable()
export class ApplyDiscountCodeUsecase {
  constructor(private readonly commandBus: CommandBus) {}

  execute(code: string, userId: string) {
    return this.commandBus.execute(new ApplyDiscountCodeCommand(code, userId));
  }
}
