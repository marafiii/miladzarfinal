import {
  Body, ConflictException, Controller, Delete, Get,
  HttpCode, HttpStatus, Inject, NotFoundException, Param, Patch, Post,
} from '@nestjs/common';
import { ApiOperation, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';
import { COLLECTION_REPOSITORY, type CollectionRepositoryPort } from '../../domain/repositories/collection.repository.js';
import { toApiSuccess } from '../../../shared/mappers/api-response.mapper.js';

class CreateCollectionDto {
  @ApiProperty() @IsString() @MinLength(1) name!: string;
  @ApiProperty() @IsString() @MinLength(1) slug!: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() image?: string;
  @ApiPropertyOptional({ default: 0 }) @IsOptional() @IsInt() @Min(0) sortOrder?: number;
}
class UpdateCollectionDto {
  @ApiPropertyOptional() @IsOptional() @IsString() name?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() slug?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() image?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isActive?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(0) sortOrder?: number;
}

@ApiTags('collections-internal')
@Controller('v1/internal/collections')
export class CollectionInternalController {
  constructor(@Inject(COLLECTION_REPOSITORY) private readonly repo: CollectionRepositoryPort) {}

  @Get() @ApiOperation({ summary: 'لیست کالکشن‌ها' })
  async list() { return toApiSuccess(await this.repo.findAll()); }

  @Post() @HttpCode(HttpStatus.CREATED) @ApiOperation({ summary: 'ایجاد کالکشن' })
  async create(@Body() dto: CreateCollectionDto) {
    if (await this.repo.slugExists(dto.slug)) throw new ConflictException('slug تکراری است.');
    return toApiSuccess(await this.repo.create(dto), HttpStatus.CREATED);
  }

  @Patch(':id') @ApiOperation({ summary: 'ویرایش کالکشن' })
  async update(@Param('id') id: string, @Body() dto: UpdateCollectionDto) {
    if (!await this.repo.findById(id)) throw new NotFoundException('کالکشن یافت نشد.');
    if (dto.slug && await this.repo.slugExists(dto.slug, id)) throw new ConflictException('slug تکراری است.');
    return toApiSuccess(await this.repo.update(id, dto));
  }

  @Delete(':id') @ApiOperation({ summary: 'حذف کالکشن' })
  async remove(@Param('id') id: string) {
    if (!await this.repo.findById(id)) throw new NotFoundException('کالکشن یافت نشد.');
    await this.repo.delete(id);
    return toApiSuccess({ deleted: true });
  }
}
