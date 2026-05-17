import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
  CreateCategoryUsecase,
  DeleteCategoryUsecase,
  SortCategoriesUsecase,
  UpdateCategoryUsecase,
} from '../../../application/use-cases/index.js';
import { toApiSuccess } from '../../../../shared/mappers/api-response.mapper.js';
import { CreateCategoryDto, SortCategoriesDto, UpdateCategoryDto } from '../../dtos/index.js';
import { SingleCategoryResponseOpenapi } from '../../openapis/category.openapi.js';

@ApiTags('category-internal')
@Controller('v1/internal/category')
export class CategoryInternalController {
  constructor(
    private readonly createCategory: CreateCategoryUsecase,
    private readonly updateCategory: UpdateCategoryUsecase,
    private readonly deleteCategory: DeleteCategoryUsecase,
    private readonly sortCategories: SortCategoriesUsecase,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'ایجاد دسته‌بندی جدید' })
  @ApiResponse({ status: HttpStatus.CREATED, type: SingleCategoryResponseOpenapi })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'داده‌های نامعتبر' })
  async create(@Body() dto: CreateCategoryDto) {
    const result = await this.createCategory.execute(
      dto.name,
      dto.slug ?? null,
      dto.parentId ?? null,
      dto.image ?? null,
      dto.description ?? null,
      dto.sortOrder ?? 0,
      dto.isActive ?? true,
    );
    return toApiSuccess(result, HttpStatus.CREATED);
  }

  @Patch('bulk-sort')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'تغییر ترتیب چند دسته‌بندی به‌صورت دسته‌ای' })
  @ApiResponse({ status: HttpStatus.OK, description: 'ترتیب به‌روز شد' })
  async bulkSort(@Body() dto: SortCategoriesDto) {
    await this.sortCategories.execute(dto.items);
    return toApiSuccess({ updated: dto.items.length });
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'ویرایش دسته‌بندی' })
  @ApiResponse({ status: HttpStatus.OK, type: SingleCategoryResponseOpenapi })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'دسته‌بندی یافت نشد' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'والد نامعتبر یا حلقه دایره‌ای' })
  async update(@Param('id') id: string, @Body() dto: UpdateCategoryDto) {
    const result = await this.updateCategory.execute(id, dto);
    return toApiSuccess(result);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'حذف دسته‌بندی' })
  @ApiQuery({ name: 'cascade', required: false, type: Boolean, description: 'حذف زیردسته‌ها هم' })
  @ApiResponse({ status: HttpStatus.OK, description: 'دسته‌بندی حذف شد' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'دارای زیردسته است — cascade=true ارسال کنید' })
  async remove(@Param('id') id: string, @Query('cascade') cascade?: string) {
    await this.deleteCategory.execute(id, cascade === 'true');
    return toApiSuccess({ deleted: true });
  }
}
