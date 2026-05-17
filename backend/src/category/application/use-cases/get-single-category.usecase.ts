import { Injectable } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { GetSingleCategoryQuery } from '../services/queries/get-single-category/get-single-category.query.js';

@Injectable()
export class GetSingleCategoryUsecase {
  constructor(private readonly queryBus: QueryBus) {}

  execute(id: string) {
    return this.queryBus.execute(new GetSingleCategoryQuery(id));
  }
}
