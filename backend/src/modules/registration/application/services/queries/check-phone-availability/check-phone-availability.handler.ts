import { Inject, Injectable } from '@nestjs/common';
import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { normalizeIranMobile } from '../../../../infrastructure/services/phone-normalizer.js';
import { USER_REPOSITORY } from '../../../../domain/interfaces/user-repository.interface.js';
import type { UserRepositoryPort } from '../../../../domain/interfaces/user-repository.interface.js';
import { CheckPhoneAvailabilityQuery } from './check-phone-availability.query.js';

@QueryHandler(CheckPhoneAvailabilityQuery)
@Injectable()
export class CheckPhoneAvailabilityHandler implements IQueryHandler<
  CheckPhoneAvailabilityQuery,
  { available: boolean; normalizedPhone: string | null }
> {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepositoryPort,
  ) {}

  async execute(
    query: CheckPhoneAvailabilityQuery,
  ): Promise<{ available: boolean; normalizedPhone: string | null }> {
    const normalizedPhone = normalizeIranMobile(query.phone);
    if (!normalizedPhone) {
      return { available: false, normalizedPhone: null };
    }
    const existing = await this.users.findByPhone(normalizedPhone);
    const available = !existing?.phoneVerifiedAt;
    return { available, normalizedPhone };
  }
}
