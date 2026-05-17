import { Injectable } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { DeleteProductImageCommand } from '../services/commands/delete-product-image/delete-product-image.command.js';

@Injectable()
export class DeleteProductImageUsecase {
  constructor(private readonly commandBus: CommandBus) {}

  execute(id: string) {
    return this.commandBus.execute(new DeleteProductImageCommand(id));
  }
}
