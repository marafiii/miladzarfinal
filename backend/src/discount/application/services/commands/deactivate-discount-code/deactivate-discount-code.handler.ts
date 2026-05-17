import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import {
  DISCOUNT_CODE_REPOSITORY,
  type DiscountCodeRepositoryPort,
} from '../../../../domain/interfaces/discount-code-repository.interface.js';
import { DeactivateDiscountCodeCommand } from './deactivate-discount-code.command.js';

@CommandHandler(DeactivateDiscountCodeCommand)
@Injectable()
export class DeactivateDiscountCodeHandler
  implements ICommandHandler<DeactivateDiscountCodeCommand, void>
{
  constructor(
    @Inject(DISCOUNT_CODE_REPOSITORY)
    private readonly repo: DiscountCodeRepositoryPort,
  ) {}

  async execute(cmd: DeactivateDiscountCodeCommand): Promise<void> {
    const entity = await this.repo.findById(cmd.id);
    if (!entity) throw new NotFoundException('کد تخفیف یافت نشد.');
    await this.repo.deactivate(cmd.id);
  }
}
