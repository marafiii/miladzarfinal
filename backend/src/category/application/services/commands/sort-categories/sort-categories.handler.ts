import { Inject, Injectable } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import {
  CATEGORY_REPOSITORY,
  type CategoryRepositoryPort,
} from '../../../../domain/interfaces/category-repository.interface.js';
import { SortCategoriesCommand } from './sort-categories.command.js';

@CommandHandler(SortCategoriesCommand)
@Injectable()
export class SortCategoriesHandler
  implements ICommandHandler<SortCategoriesCommand, void>
{
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categories: CategoryRepositoryPort,
  ) {}

  async execute(command: SortCategoriesCommand): Promise<void> {
    await this.categories.updateSortOrders(command.items);
  }
}
