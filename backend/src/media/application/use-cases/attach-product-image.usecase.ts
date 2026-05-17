import { Injectable } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { AttachProductImageCommand } from '../services/commands/attach-product-image/attach-product-image.command.js';

@Injectable()
export class AttachProductImageUsecase {
  constructor(private readonly commandBus: CommandBus) {}

  execute(productId: string, mediaId: string, sortOrder: number) {
    return this.commandBus.execute(new AttachProductImageCommand(productId, mediaId, sortOrder));
  }
}
