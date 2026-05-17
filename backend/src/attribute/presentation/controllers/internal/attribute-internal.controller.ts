import {
  Body, ConflictException, Controller, Delete, Get,
  HttpCode, HttpStatus, Inject, NotFoundException, Param, Patch, Post,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ATTRIBUTE_REPOSITORY, type AttributeRepositoryPort } from '../../../domain/interfaces/attribute-repository.interface.js';
import {
  CreateAttributeDto, CreateAttributeValueDto,
  LinkCategoryAttributeDto, UpdateAttributeDto, UpdateAttributeValueDto,
} from '../../dtos/create-attribute.dto.js';
import { toApiSuccess } from '../../../../shared/mappers/api-response.mapper.js';

@ApiTags('attributes-internal')
@Controller('v1/internal/attributes')
export class AttributeInternalController {
  constructor(
    @Inject(ATTRIBUTE_REPOSITORY) private readonly repo: AttributeRepositoryPort,
  ) {}

  // ─── Attribute CRUD ────────────────────────────────────────────────────────

  @Get()
  @ApiOperation({ summary: 'لیست تمام ویژگی‌ها با مقادیرشان' })
  async list() {
    const attrs = await this.repo.findAll(true);
    return toApiSuccess(attrs);
  }

  @Get(':id')
  @ApiOperation({ summary: 'یک ویژگی با مقادیرش' })
  async getOne(@Param('id') id: string) {
    const attr = await this.repo.findById(id, true);
    if (!attr) throw new NotFoundException('ویژگی یافت نشد.');
    return toApiSuccess(attr);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'ایجاد ویژگی جدید' })
  async create(@Body() dto: CreateAttributeDto) {
    if (await this.repo.slugExists(dto.slug)) {
      throw new ConflictException('این slug قبلاً استفاده شده است.');
    }
    const attr = await this.repo.create({
      name:        dto.name,
      slug:        dto.slug,
      displayName: dto.displayName,
      unit:        dto.unit,
      filterType:  dto.filterType,
      inputType:   dto.inputType,
      isGlobal:    dto.isGlobal,
      isFiltrable: dto.isFiltrable,
      isRequired:  dto.isRequired,
      sortOrder:   dto.sortOrder,
    });
    return toApiSuccess(attr, HttpStatus.CREATED);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'ویرایش ویژگی' })
  async update(@Param('id') id: string, @Body() dto: UpdateAttributeDto) {
    const existing = await this.repo.findById(id);
    if (!existing) throw new NotFoundException('ویژگی یافت نشد.');
    if (dto.slug && dto.slug !== existing.slug && await this.repo.slugExists(dto.slug, id)) {
      throw new ConflictException('این slug قبلاً استفاده شده است.');
    }
    const attr = await this.repo.update(id, dto);
    return toApiSuccess(attr);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'حذف ویژگی (و تمام مقادیر آن)' })
  async remove(@Param('id') id: string) {
    if (!await this.repo.findById(id)) throw new NotFoundException('ویژگی یافت نشد.');
    await this.repo.delete(id);
    return toApiSuccess({ deleted: true });
  }

  // ─── Attribute Values ──────────────────────────────────────────────────────

  @Post(':id/values')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'افزودن مقدار به ویژگی' })
  async addValue(@Param('id') attributeId: string, @Body() dto: CreateAttributeValueDto) {
    if (!await this.repo.findById(attributeId)) throw new NotFoundException('ویژگی یافت نشد.');
    if (await this.repo.valueSlugExistsInAttribute(attributeId, dto.slug)) {
      throw new ConflictException('این slug در ویژگی تکراری است.');
    }
    const val = await this.repo.createValue({ attributeId, ...dto });
    return toApiSuccess(val, HttpStatus.CREATED);
  }

  @Patch('values/:valueId')
  @ApiOperation({ summary: 'ویرایش مقدار ویژگی' })
  async updateValue(@Param('valueId') id: string, @Body() dto: UpdateAttributeValueDto) {
    const existing = await this.repo.findValueById(id);
    if (!existing) throw new NotFoundException('مقدار ویژگی یافت نشد.');
    if (dto.slug && dto.slug !== existing.slug) {
      if (await this.repo.valueSlugExistsInAttribute(existing.attributeId, dto.slug, id)) {
        throw new ConflictException('این slug در ویژگی تکراری است.');
      }
    }
    const val = await this.repo.updateValue(id, dto);
    return toApiSuccess(val);
  }

  @Delete('values/:valueId')
  @ApiOperation({ summary: 'حذف مقدار ویژگی' })
  async removeValue(@Param('valueId') id: string) {
    if (!await this.repo.findValueById(id)) throw new NotFoundException('مقدار ویژگی یافت نشد.');
    await this.repo.deleteValue(id);
    return toApiSuccess({ deleted: true });
  }

  // ─── Category Links ────────────────────────────────────────────────────────

  @Post(':id/categories')
  @ApiOperation({ summary: 'اتصال ویژگی به یک دسته‌بندی' })
  async linkCategory(@Param('id') attributeId: string, @Body() dto: LinkCategoryAttributeDto) {
    await this.repo.linkToCategory(dto.categoryId, attributeId, dto.sortOrder);
    return toApiSuccess({ linked: true });
  }

  @Delete(':id/categories/:categoryId')
  @ApiOperation({ summary: 'قطع اتصال ویژگی از دسته‌بندی' })
  async unlinkCategory(@Param('id') attributeId: string, @Param('categoryId') categoryId: string) {
    await this.repo.unlinkFromCategory(categoryId, attributeId);
    return toApiSuccess({ unlinked: true });
  }
}
