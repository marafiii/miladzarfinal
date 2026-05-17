import { Inject, Injectable } from '@nestjs/common';
import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import {
  CATEGORY_REPOSITORY,
  type CategoryRepositoryPort,
} from '../../../../domain/interfaces/category-repository.interface.js';
import {
  buildCategoryTree,
  type CategoryTreeNode,
} from '../../../mappers/category-tree.mapper.js';
import { GetSingleCategoryQuery } from './get-single-category.query.js';

@QueryHandler(GetSingleCategoryQuery)
@Injectable()
export class GetSingleCategoryHandler
  implements IQueryHandler<GetSingleCategoryQuery, CategoryTreeNode | null>
{
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categories: CategoryRepositoryPort,
  ) {}

  async execute(query: GetSingleCategoryQuery): Promise<CategoryTreeNode | null> {
    const target = await this.categories.findById(query.id);
    if (!target) return null;

    const all = await this.categories.findAll();
    // Build subtree rooted at the target category
    const [node] = buildCategoryTree(
      all.filter((c) => c.id === target.id || this.isDescendantOf(c.id, target.id, all)),
      target.parentId,
    );
    return node ?? null;
  }

  private isDescendantOf(
    id: string,
    ancestorId: string,
    all: { id: string; parentId: string | null }[],
  ): boolean {
    let current = all.find((c) => c.id === id);
    while (current?.parentId) {
      if (current.parentId === ancestorId) return true;
      current = all.find((c) => c.id === current!.parentId);
    }
    return false;
  }
}
