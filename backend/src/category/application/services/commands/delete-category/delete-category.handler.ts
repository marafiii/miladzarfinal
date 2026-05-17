import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import {
  CATEGORY_REPOSITORY,
  type CategoryRepositoryPort,
} from '../../../../domain/interfaces/category-repository.interface.js';
import { DeleteCategoryCommand } from './delete-category.command.js';

@CommandHandler(DeleteCategoryCommand)
@Injectable()
export class DeleteCategoryHandler
  implements ICommandHandler<DeleteCategoryCommand, void>
{
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categories: CategoryRepositoryPort,
  ) {}

  async execute(command: DeleteCategoryCommand): Promise<void> {
    const existing = await this.categories.findById(command.id);
    if (!existing) throw new NotFoundException('دسته‌بندی یافت نشد.');

    const descendants = await this.categories.findDescendantIds(command.id);

    if (descendants.length > 0 && !command.cascade) {
      throw new BadRequestException(
        `این دسته‌بندی دارای ${descendants.length} زیردسته است. برای حذف همه، پارامتر cascade=true ارسال کنید.`,
      );
    }

    // Delete descendants deepest-first to avoid FK constraint violations
    if (command.cascade && descendants.length > 0) {
      const all = await this.categories.findAll();
      const ordered = this.topologicalDeleteOrder(command.id, all.map((c) => ({ id: c.id, parentId: c.parentId })));
      for (const id of ordered) {
        await this.categories.delete(id);
      }
    }

    await this.categories.delete(command.id);
  }

  /** Returns descendant IDs ordered from deepest to shallowest for safe deletion */
  private topologicalDeleteOrder(
    rootId: string,
    nodes: { id: string; parentId: string | null }[],
  ): string[] {
    const childMap = new Map<string, string[]>();
    for (const { id, parentId } of nodes) {
      if (parentId) {
        if (!childMap.has(parentId)) childMap.set(parentId, []);
        childMap.get(parentId)!.push(id);
      }
    }

    const result: string[] = [];
    const dfs = (id: string) => {
      for (const child of childMap.get(id) ?? []) {
        dfs(child);
      }
      if (id !== rootId) result.push(id);
    };
    dfs(rootId);
    return result;
  }
}
