import type { DiscountScope } from '../../../../domain/models/entities/discount-code.entity.js';

export class ListDiscountCodesQuery {
  constructor(
    public readonly isActive?: boolean,
    public readonly scope?: DiscountScope,
    public readonly limit: number = 50,
    public readonly offset: number = 0,
  ) {}
}
