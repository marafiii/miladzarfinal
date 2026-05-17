import { Injectable } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { CreateCategoryCommand } from '../services/commands/create-category/create-category.command.js';

@Injectable()
export class CreateCategoryUsecase {
  constructor(private readonly commandBus: CommandBus) {}

  execute(
    name: string,
    slug: string | null,
    parentId: string | null,
    image: string | null,
    description: string | null,
    sortOrder: number,
    isActive: boolean,
  ) {
    return this.commandBus.execute(
      new CreateCategoryCommand(name, slug, parentId, image, description, sortOrder, isActive),
    );
  }
}
