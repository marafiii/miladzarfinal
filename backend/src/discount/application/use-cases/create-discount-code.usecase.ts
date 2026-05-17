import { Injectable } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import type { DiscountScope, DiscountType } from '../../domain/models/entities/discount-code.entity.js';
import { CreateDiscountCodeCommand } from '../services/commands/create-discount-code/create-discount-code.command.js';

/** HTTP-layer payload — distinct from the persistence interface in domain/interfaces */
export interface CreateDiscountCodePayload {
  type: DiscountType;
  value: number;
  scope: DiscountScope;
  manualCode?: string | null;
  userId?: string | null;
  maxUses?: number | null;
  isActive?: boolean;
  startsAt?: Date | null;
  expiresAt?: Date | null;
  description?: string | null;
}

@Injectable()
export class CreateDiscountCodeUsecase {
  constructor(private readonly commandBus: CommandBus) {}

  execute(input: CreateDiscountCodePayload) {
    return this.commandBus.execute(
      new CreateDiscountCodeCommand(
        input.type,
        input.value,
        input.scope,
        input.manualCode   ?? null,
        input.userId       ?? null,
        input.maxUses      ?? null,
        input.isActive     ?? true,
        input.startsAt     ?? null,
        input.expiresAt    ?? null,
        input.description  ?? null,
      ),
    );
  }
}
