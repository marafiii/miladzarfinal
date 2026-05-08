import { Injectable } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { CheckPhoneAvailabilityQuery } from '../services/queries/check-phone-availability/check-phone-availability.query.js';

@Injectable()
export class CheckPhoneAvailabilityUsecase {
  constructor(private readonly queryBus: QueryBus) {}

  execute(phone: string) {
    return this.queryBus.execute(new CheckPhoneAvailabilityQuery(phone));
  }
}
