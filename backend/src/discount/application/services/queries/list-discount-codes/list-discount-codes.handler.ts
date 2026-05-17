import { Inject, Injectable } from '@nestjs/common';
import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import {
  DISCOUNT_CODE_REPOSITORY,
  type DiscountCodeRepositoryPort,
} from '../../../../domain/interfaces/discount-code-repository.interface.js';
import type { DiscountCodeEntity } from '../../../../domain/models/entities/discount-code.entity.js';
import { ListDiscountCodesQuery } from './list-discount-codes.query.js';

@QueryHandler(ListDiscountCodesQuery)
@Injectable()
export class ListDiscountCodesHandler
  implements IQueryHandler<ListDiscountCodesQuery, { items: DiscountCodeEntity[]; total: number }>
{
  constructor(
    @Inject(DISCOUNT_CODE_REPOSITORY)
    private readonly repo: DiscountCodeRepositoryPort,
  ) {}

  execute(query: ListDiscountCodesQuery) {
    return this.repo.list({
      isActive: query.isActive,
      scope:    query.scope,
      limit:    query.limit,
      offset:   query.offset,
    });
  }
}
