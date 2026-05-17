import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';

import { DISCOUNT_CODE_REPOSITORY } from '../../domain/interfaces/discount-code-repository.interface.js';
import { DiscountCodeRepository } from '../../domain/repositories/discount-code.repository.js';

// Commands
import { CreateDiscountCodeHandler }     from '../../application/services/commands/create-discount-code/create-discount-code.handler.js';
import { ApplyDiscountCodeHandler }      from '../../application/services/commands/apply-discount-code/apply-discount-code.handler.js';
import { DeactivateDiscountCodeHandler } from '../../application/services/commands/deactivate-discount-code/deactivate-discount-code.handler.js';

// Queries
import { ValidateDiscountCodeHandler } from '../../application/services/queries/validate-discount-code/validate-discount-code.handler.js';
import { ListDiscountCodesHandler }    from '../../application/services/queries/list-discount-codes/list-discount-codes.handler.js';

// Use-cases
import {
  CreateDiscountCodeUsecase,
  ApplyDiscountCodeUsecase,
  DeactivateDiscountCodeUsecase,
  ValidateDiscountCodeUsecase,
  ListDiscountCodesUsecase,
} from '../../application/use-cases/index.js';

// Controllers
import { DiscountInternalController } from '../../presentation/controllers/internal/discount-internal.controller.js';
import { DiscountClientController }   from '../../presentation/controllers/v1/discount-client.controller.js';

const COMMAND_HANDLERS = [
  CreateDiscountCodeHandler,
  ApplyDiscountCodeHandler,
  DeactivateDiscountCodeHandler,
];

const QUERY_HANDLERS = [
  ValidateDiscountCodeHandler,
  ListDiscountCodesHandler,
];

const USE_CASES = [
  CreateDiscountCodeUsecase,
  ApplyDiscountCodeUsecase,
  DeactivateDiscountCodeUsecase,
  ValidateDiscountCodeUsecase,
  ListDiscountCodesUsecase,
];

@Module({
  imports: [CqrsModule],
  providers: [
    { provide: DISCOUNT_CODE_REPOSITORY, useClass: DiscountCodeRepository },
    ...COMMAND_HANDLERS,
    ...QUERY_HANDLERS,
    ...USE_CASES,
  ],
  controllers: [DiscountInternalController, DiscountClientController],
})
export class DiscountModule {}
