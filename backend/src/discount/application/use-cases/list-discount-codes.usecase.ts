import { Injectable } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import type { DiscountScope } from '../../domain/models/entities/discount-code.entity.js';
import { ListDiscountCodesQuery } from '../services/queries/list-discount-codes/list-discount-codes.query.js';

@Injectable()
export class ListDiscountCodesUsecase {
  constructor(private readonly queryBus: QueryBus) {}

  execute(isActive?: boolean, scope?: DiscountScope, limit = 50, offset = 0) {
    return this.queryBus.execute(new ListDiscountCodesQuery(isActive, scope, limit, offset));
  }
}
