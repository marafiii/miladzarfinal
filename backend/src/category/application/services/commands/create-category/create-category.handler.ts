import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import {
  CATEGORY_REPOSITORY,
  type CategoryRepositoryPort,
} from '../../../../domain/interfaces/category-repository.interface.js';
import { CategoryEntity } from '../../../../domain/models/entities/category.entity.js';
import { generateSlug } from '../../../../infrastructure/services/slug.util.js';
import { CreateCategoryCommand } from './create-category.command.js';

@CommandHandler(CreateCategoryCommand)
@Injectable()
export class CreateCategoryHandler
  implements ICommandHandler<CreateCategoryCommand, CategoryEntity>
{
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categories: CategoryRepositoryPort,
  ) {}

  async execute(command: CreateCategoryCommand): Promise<CategoryEntity> {
    if (command.parentId) {
      const parent = await this.categories.findById(command.parentId);
      if (!parent) {
        throw new BadRequestException('دسته‌بندی والد یافت نشد.');
      }
    }

    const baseSlug = command.slug
      ? generateSlug(command.slug)
      : generateSlug(command.name);

    const slug = await this.resolveUniqueSlug(baseSlug);

    return this.categories.create({
      name: command.name,
      slug,
      parentId: command.parentId,
      image: command.image,
      description: command.description,
      sortOrder: command.sortOrder,
      isActive: command.isActive,
    });
  }

  private async resolveUniqueSlug(base: string): Promise<string> {
    let slug = base;
    let counter = 0;
    while (await this.categories.slugExists(slug)) {
      counter++;
      slug = `${base}-${counter}`;
    }
    return slug;
  }
}
