import { Injectable } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { DeleteCategoryCommand } from '../services/commands/delete-category/delete-category.command.js';

@Injectable()
export class DeleteCategoryUsecase {
  constructor(private readonly commandBus: CommandBus) {}

  execute(id: string, cascade = false) {
    return this.commandBus.execute(new DeleteCategoryCommand(id, cascade));
  }
}
