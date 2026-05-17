import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { CATEGORY_REPOSITORY } from '../../domain/interfaces/category-repository.interface.js';
import { CategoryRepository } from '../../domain/repositories/category.repository.js';
import { CreateCategoryHandler } from '../../application/services/commands/create-category/create-category.handler.js';
import { UpdateCategoryHandler } from '../../application/services/commands/update-category/update-category.handler.js';
import { DeleteCategoryHandler } from '../../application/services/commands/delete-category/delete-category.handler.js';
import { SortCategoriesHandler } from '../../application/services/commands/sort-categories/sort-categories.handler.js';
import { GetCategoryTreeHandler } from '../../application/services/queries/get-category-tree/get-category-tree.handler.js';
import { GetSingleCategoryHandler } from '../../application/services/queries/get-single-category/get-single-category.handler.js';
import {
  CreateCategoryUsecase,
  UpdateCategoryUsecase,
  DeleteCategoryUsecase,
  SortCategoriesUsecase,
  GetCategoryTreeUsecase,
  GetSingleCategoryUsecase,
} from '../../application/use-cases/index.js';
import { CategoryClientController } from '../../presentation/controllers/v1/category-client.controller.js';
import { CategoryInternalController } from '../../presentation/controllers/internal/category-internal.controller.js';
const commandHandlers = [
  CreateCategoryHandler,
  UpdateCategoryHandler,
  DeleteCategoryHandler,
  SortCategoriesHandler,
];

const queryHandlers = [GetCategoryTreeHandler, GetSingleCategoryHandler];

const useCases = [
  CreateCategoryUsecase,
  UpdateCategoryUsecase,
  DeleteCategoryUsecase,
  SortCategoriesUsecase,
  GetCategoryTreeUsecase,
  GetSingleCategoryUsecase,
];

@Module({
  imports: [CqrsModule],
  controllers: [CategoryClientController, CategoryInternalController],
  providers: [
    ...commandHandlers,
    ...queryHandlers,
    ...useCases,
    { provide: CATEGORY_REPOSITORY, useClass: CategoryRepository },
  ],
})
export class CategoryModule {}
