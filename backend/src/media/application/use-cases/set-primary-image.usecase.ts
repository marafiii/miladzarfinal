import { Injectable } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { SetPrimaryImageCommand } from '../services/commands/set-primary-image/set-primary-image.command.js';

@Injectable()
export class SetPrimaryImageUsecase {
  constructor(private readonly commandBus: CommandBus) {}

  execute(productId: string, productImageId: string) {
    return this.commandBus.execute(new SetPrimaryImageCommand(productId, productImageId));
  }
}
