import { Inject, Injectable } from '@nestjs/common';
import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import {
  DISCOUNT_CODE_REPOSITORY,
  type DiscountCodeRepositoryPort,
} from '../../../../domain/interfaces/discount-code-repository.interface.js';
import { ValidateDiscountCodeQuery } from './validate-discount-code.query.js';

export interface ValidationResult {
  isValid:        boolean;
  reason:         string | null;
  discountType:   string | null;
  discountValue:  number | null;
  code:           string | null;
  expiresAt:      Date   | null;
  remainingUses:  number | null;
}

@QueryHandler(ValidateDiscountCodeQuery)
@Injectable()
export class ValidateDiscountCodeHandler
  implements IQueryHandler<ValidateDiscountCodeQuery, ValidationResult>
{
  constructor(
    @Inject(DISCOUNT_CODE_REPOSITORY)
    private readonly repo: DiscountCodeRepositoryPort,
  ) {}

  async execute(query: ValidateDiscountCodeQuery): Promise<ValidationResult> {
    const entity = await this.repo.findByCode(query.code.toUpperCase());
    const invalid = (reason: string): ValidationResult => ({
      isValid: false, reason, discountType: null, discountValue: null,
      code: null, expiresAt: null, remainingUses: null,
    });

    if (!entity) return invalid('کد تخفیف یافت نشد.');

    const now = new Date();
    if (!entity.isActive)                             return invalid('این کد تخفیف غیرفعال است.');
    if (entity.startsAt && now < entity.startsAt)     return invalid('این کد تخفیف هنوز فعال نشده است.');
    if (entity.expiresAt && now > entity.expiresAt)   return invalid('این کد تخفیف منقضی شده است.');
    if (entity.maxUses !== null && entity.usedCount >= entity.maxUses) {
      return invalid('ظرفیت استفاده از این کد تخفیف تمام شده است.');
    }
    if (entity.scope === 'USER_SPECIFIC' && entity.userId !== query.userId) {
      return invalid('این کد تخفیف متعلق به شما نیست.');
    }

    const alreadyUsed = await this.repo.hasUserUsed(entity.id, query.userId);
    if (alreadyUsed) return invalid('این کد تخفیف قبلاً توسط شما استفاده شده است.');

    return {
      isValid:       true,
      reason:        null,
      discountType:  entity.type,
      discountValue: entity.value,
      code:          entity.code,
      expiresAt:     entity.expiresAt,
      remainingUses: entity.maxUses !== null ? entity.maxUses - entity.usedCount : null,
    };
  }
}
