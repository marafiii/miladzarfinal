import { Injectable } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { GetCategoryTreeQuery } from '../services/queries/get-category-tree/get-category-tree.query.js';

@Injectable()
export class GetCategoryTreeUsecase {
  constructor(private readonly queryBus: QueryBus) {}

  execute(onlyActive = true) {
    return this.queryBus.execute(new GetCategoryTreeQuery(onlyActive));
  }
}
