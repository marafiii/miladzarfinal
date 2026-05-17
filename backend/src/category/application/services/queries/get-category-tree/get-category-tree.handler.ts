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
import { GetCategoryTreeQuery } from './get-category-tree.query.js';

@QueryHandler(GetCategoryTreeQuery)
@Injectable()
export class GetCategoryTreeHandler
  implements IQueryHandler<GetCategoryTreeQuery, CategoryTreeNode[]>
{
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categories: CategoryRepositoryPort,
  ) {}

  async execute(query: GetCategoryTreeQuery): Promise<CategoryTreeNode[]> {
    const all = await this.categories.findAll();
    const filtered = query.onlyActive ? all.filter((c) => c.isActive) : all;
    return buildCategoryTree(filtered);
  }
}
