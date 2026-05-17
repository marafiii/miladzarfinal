import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import {
  DISCOUNT_CODE_REPOSITORY,
  type DiscountCodeRepositoryPort,
} from '../../../../domain/interfaces/discount-code-repository.interface.js';
import { type DiscountCodeEntity } from '../../../../domain/models/entities/discount-code.entity.js';
import { ApplyDiscountCodeCommand } from './apply-discount-code.command.js';

export interface ApplyDiscountCodeResult {
  discountType:  string;
  discountValue: number;
  code:          string;
}

@CommandHandler(ApplyDiscountCodeCommand)
@Injectable()
export class ApplyDiscountCodeHandler
  implements ICommandHandler<ApplyDiscountCodeCommand, ApplyDiscountCodeResult>
{
  constructor(
    @Inject(DISCOUNT_CODE_REPOSITORY)
    private readonly repo: DiscountCodeRepositoryPort,
  ) {}

  async execute(cmd: ApplyDiscountCodeCommand): Promise<ApplyDiscountCodeResult> {
    const entity = await this.repo.findByCode(cmd.code.toUpperCase());
    if (!entity) throw new NotFoundException('کد تخفیف یافت نشد.');

    this.assertUsable(entity, cmd.userId);

    // Check if this user has already used the code
    const alreadyUsed = await this.repo.hasUserUsed(entity.id, cmd.userId);
    if (alreadyUsed) {
      throw new BadRequestException('این کد تخفیف قبلاً توسط شما استفاده شده است.');
    }

    // Atomically record usage + increment counter
    await this.repo.applyForUser(entity.id, cmd.userId);

    return {
      discountType:  entity.type,
      discountValue: entity.value,
      code:          entity.code,
    };
  }

  private assertUsable(entity: DiscountCodeEntity, userId: string): void {
    const now = new Date();

    if (!entity.isActive) {
      throw new BadRequestException('این کد تخفیف غیرفعال است.');
    }
    if (entity.startsAt && now < entity.startsAt) {
      throw new BadRequestException('این کد تخفیف هنوز فعال نشده است.');
    }
    if (entity.expiresAt && now > entity.expiresAt) {
      throw new BadRequestException('این کد تخفیف منقضی شده است.');
    }
    if (entity.maxUses !== null && entity.usedCount >= entity.maxUses) {
      throw new BadRequestException('ظرفیت استفاده از این کد تخفیف تمام شده است.');
    }
    if (entity.scope === 'USER_SPECIFIC' && entity.userId !== userId) {
      throw new BadRequestException('این کد تخفیف متعلق به شما نیست.');
    }
  }
}
