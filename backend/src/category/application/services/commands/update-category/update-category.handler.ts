import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import {
  CATEGORY_REPOSITORY,
  type CategoryRepositoryPort,
} from '../../../../domain/interfaces/category-repository.interface.js';
import { CategoryEntity } from '../../../../domain/models/entities/category.entity.js';
import { generateSlug } from '../../../../infrastructure/services/slug.util.js';
import { UpdateCategoryCommand } from './update-category.command.js';

@CommandHandler(UpdateCategoryCommand)
@Injectable()
export class UpdateCategoryHandler
  implements ICommandHandler<UpdateCategoryCommand, CategoryEntity>
{
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categories: CategoryRepositoryPort,
  ) {}

  async execute(command: UpdateCategoryCommand): Promise<CategoryEntity> {
    const existing = await this.categories.findById(command.id);
    if (!existing) throw new NotFoundException('دسته‌بندی یافت نشد.');

    if (command.parentId !== undefined) {
      await this.validateParent(command.id, command.parentId);
    }

    let slug: string | undefined;
    if (command.slug !== undefined) {
      const base = generateSlug(command.slug || command.name || existing.name);
      slug = await this.resolveUniqueSlug(base, command.id);
    } else if (command.name !== undefined && command.name !== existing.name) {
      // Auto-regenerate slug when name changes (if slug not explicitly provided)
      const base = generateSlug(command.name);
      slug = await this.resolveUniqueSlug(base, command.id);
    }

    return this.categories.update(command.id, {
      name: command.name,
      slug,
      parentId: command.parentId,
      image: command.image,
      description: command.description,
      sortOrder: command.sortOrder,
      isActive: command.isActive,
    });
  }

  private async validateParent(id: string, parentId: string | null): Promise<void> {
    if (parentId === null) return;

    if (parentId === id) {
      throw new BadRequestException('یک دسته‌بندی نمی‌تواند والد خودش باشد.');
    }

    const descendants = await this.categories.findDescendantIds(id);
    if (descendants.includes(parentId)) {
      throw new BadRequestException(
        'تنظیم این والد باعث ایجاد حلقه دایره‌ای در ساختار درختی می‌شود.',
      );
    }

    const parent = await this.categories.findById(parentId);
    if (!parent) throw new BadRequestException('دسته‌بندی والد یافت نشد.');
  }

  private async resolveUniqueSlug(base: string, excludeId: string): Promise<string> {
    let slug = base;
    let counter = 0;
    while (await this.categories.slugExists(slug, excludeId)) {
      counter++;
      slug = `${base}-${counter}`;
    }
    return slug;
  }
}
