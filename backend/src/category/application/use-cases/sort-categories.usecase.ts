import { Injectable } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { SortCategoriesCommand } from '../services/commands/sort-categories/sort-categories.command.js';

@Injectable()
export class SortCategoriesUsecase {
  constructor(private readonly commandBus: CommandBus) {}

  execute(items: { id: string; sortOrder: number }[]) {
    return this.commandBus.execute(new SortCategoriesCommand(items));
  }
}
