import {
  Controller,
  Get,
  HttpStatus,
  NotFoundException,
  Param,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { GetCategoryTreeUsecase, GetSingleCategoryUsecase } from '../../../application/use-cases/index.js';
import { toApiSuccess } from '../../../../shared/mappers/api-response.mapper.js';
import {
  CategoryTreeResponseOpenapi,
  SingleCategoryResponseOpenapi,
} from '../../openapis/category.openapi.js';

@ApiTags('category')
@Controller('v1/client/category')
export class CategoryClientController {
  constructor(
    private readonly getCategoryTree: GetCategoryTreeUsecase,
    private readonly getSingleCategory: GetSingleCategoryUsecase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'دریافت درخت کامل دسته‌بندی‌های فعال' })
  @ApiQuery({ name: 'all', required: false, type: Boolean, description: 'نمایش دسته‌های غیرفعال هم' })
  @ApiResponse({ status: HttpStatus.OK, type: CategoryTreeResponseOpenapi })
  async getTree(@Query('all') all?: string) {
    const onlyActive = all !== 'true';
    const result = await this.getCategoryTree.execute(onlyActive);
    return toApiSuccess(result);
  }

  @Get(':id')
  @ApiOperation({ summary: 'دریافت یک دسته‌بندی به همراه زیردسته‌هایش' })
  @ApiResponse({ status: HttpStatus.OK, type: SingleCategoryResponseOpenapi })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'دسته‌بندی یافت نشد' })
  async getOne(@Param('id') id: string) {
    const result = await this.getSingleCategory.execute(id);
    if (!result) throw new NotFoundException('دسته‌بندی یافت نشد.');
    return toApiSuccess(result);
  }
}
