import { Injectable } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { SortProductImagesCommand } from '../services/commands/sort-product-images/sort-product-images.command.js';

@Injectable()
export class SortProductImagesUsecase {
  constructor(private readonly commandBus: CommandBus) {}

  execute(items: { id: string; sortOrder: number }[]) {
    return this.commandBus.execute(new SortProductImagesCommand(items));
  }
}
