import { Injectable } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { DeactivateDiscountCodeCommand } from '../services/commands/deactivate-discount-code/deactivate-discount-code.command.js';

@Injectable()
export class DeactivateDiscountCodeUsecase {
  constructor(private readonly commandBus: CommandBus) {}

  execute(id: string) {
    return this.commandBus.execute(new DeactivateDiscountCodeCommand(id));
  }
}
