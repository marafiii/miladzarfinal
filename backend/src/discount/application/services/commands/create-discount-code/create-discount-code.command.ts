import type { DiscountScope, DiscountType } from '../../../../domain/models/entities/discount-code.entity.js';

export class CreateDiscountCodeCommand {
  constructor(
    public readonly type: DiscountType,
    public readonly value: number,
    public readonly scope: DiscountScope,
    /** If null → auto-generate a 6-char code */
    public readonly manualCode: string | null,
    public readonly userId: string | null,
    public readonly maxUses: number | null,
    public readonly isActive: boolean,
    public readonly startsAt: Date | null,
    public readonly expiresAt: Date | null,
    public readonly description: string | null,
  ) {}
}
