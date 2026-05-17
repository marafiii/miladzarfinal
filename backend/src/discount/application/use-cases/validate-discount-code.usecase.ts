import { Injectable } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { ValidateDiscountCodeQuery } from '../services/queries/validate-discount-code/validate-discount-code.query.js';

@Injectable()
export class ValidateDiscountCodeUsecase {
  constructor(private readonly queryBus: QueryBus) {}

  execute(code: string, userId: string) {
    return this.queryBus.execute(new ValidateDiscountCodeQuery(code, userId));
  }
}
