import {
  Body, ConflictException, Controller, Delete, Get,
  HttpCode, HttpStatus, Inject, NotFoundException, Param, Patch, Post,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';
import { ApiPropertyOptional, ApiProperty } from '@nestjs/swagger';
import { BRAND_REPOSITORY, type BrandRepositoryPort } from '../../domain/repositories/brand.repository.js';
import { toApiSuccess } from '../../../shared/mappers/api-response.mapper.js';

class CreateBrandDto {
  @ApiProperty() @IsString() @MinLength(1) name!: string;
  @ApiProperty() @IsString() @MinLength(1) slug!: string;
  @ApiPropertyOptional() @IsOptional() @IsString() logo?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional({ default: 0 }) @IsOptional() @IsInt() @Min(0) sortOrder?: number;
}

class UpdateBrandDto {
  @ApiPropertyOptional() @IsOptional() @IsString() name?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() slug?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() logo?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isActive?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(0) sortOrder?: number;
}

@ApiTags('brands-internal')
@Controller('v1/internal/brands')
export class BrandInternalController {
  constructor(@Inject(BRAND_REPOSITORY) private readonly repo: BrandRepositoryPort) {}

  @Get() @ApiOperation({ summary: 'لیست برندها' })
  async list() { return toApiSuccess(await this.repo.findAll()); }

  @Post() @HttpCode(HttpStatus.CREATED) @ApiOperation({ summary: 'ایجاد برند' })
  async create(@Body() dto: CreateBrandDto) {
    if (await this.repo.slugExists(dto.slug)) throw new ConflictException('این slug تکراری است.');
    return toApiSuccess(await this.repo.create(dto), HttpStatus.CREATED);
  }

  @Patch(':id') @ApiOperation({ summary: 'ویرایش برند' })
  async update(@Param('id') id: string, @Body() dto: UpdateBrandDto) {
    if (!await this.repo.findById(id)) throw new NotFoundException('برند یافت نشد.');
    if (dto.slug && await this.repo.slugExists(dto.slug, id)) throw new ConflictException('slug تکراری است.');
    return toApiSuccess(await this.repo.update(id, dto));
  }

  @Delete(':id') @ApiOperation({ summary: 'حذف برند' })
  async remove(@Param('id') id: string) {
    if (!await this.repo.findById(id)) throw new NotFoundException('برند یافت نشد.');
    await this.repo.delete(id);
    return toApiSuccess({ deleted: true });
  }
}
