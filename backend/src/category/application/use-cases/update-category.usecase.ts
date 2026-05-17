import { Injectable } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { UpdateCategoryCommand } from '../services/commands/update-category/update-category.command.js';

@Injectable()
export class UpdateCategoryUsecase {
  constructor(private readonly commandBus: CommandBus) {}

  execute(
    id: string,
    fields: {
      name?: string;
      slug?: string;
      parentId?: string | null;
      image?: string | null;
      description?: string | null;
      sortOrder?: number;
      isActive?: boolean;
    },
  ) {
    return this.commandBus.execute(
      new UpdateCategoryCommand(
        id,
        fields.name,
        fields.slug,
        fields.parentId,
        fields.image,
        fields.description,
        fields.sortOrder,
        fields.isActive,
      ),
    );
  }
}
