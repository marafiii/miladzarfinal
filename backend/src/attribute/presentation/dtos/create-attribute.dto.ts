import {
  IsBoolean, IsIn, IsInt, IsOptional, IsString, MaxLength, Min, MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { FilterType, InputType } from '../../domain/models/entities/attribute.entity.js';

const FILTER_TYPES = ['MULTI_SELECT','SINGLE_SELECT','RANGE','BOOLEAN','COLOR_SWATCH','SIZE_SELECT'] as const;
const INPUT_TYPES  = ['CHECKBOX','RADIO','RANGE_SLIDER','COLOR_PICKER','TOGGLE','SELECT'] as const;

export class CreateAttributeDto {
  @ApiProperty({ example: 'Material', description: 'نام داخلی attribute' })
  @IsString() @MinLength(1) @MaxLength(100)
  name!: string;

  @ApiProperty({ example: 'material' })
  @IsString() @MinLength(1) @MaxLength(100)
  slug!: string;

  @ApiProperty({ example: 'جنس', description: 'نام نمایشی برای فرانت' })
  @IsString() @MinLength(1) @MaxLength(200)
  displayName!: string;

  @ApiPropertyOptional({ example: 'گرم' })
  @IsOptional() @IsString()
  unit?: string;

  @ApiProperty({ enum: FILTER_TYPES, example: 'MULTI_SELECT' })
  @IsIn(FILTER_TYPES as unknown as FilterType[])
  filterType!: FilterType;

  @ApiProperty({ enum: INPUT_TYPES, example: 'CHECKBOX' })
  @IsIn(INPUT_TYPES as unknown as InputType[])
  inputType!: InputType;

  @ApiPropertyOptional({ default: true }) @IsOptional() @IsBoolean() isGlobal?: boolean;
  @ApiPropertyOptional({ default: true }) @IsOptional() @IsBoolean() isFiltrable?: boolean;
  @ApiPropertyOptional({ default: false }) @IsOptional() @IsBoolean() isRequired?: boolean;
  @ApiPropertyOptional({ default: 0 }) @IsOptional() @IsInt() @Min(0) sortOrder?: number;
}

export class UpdateAttributeDto {
  @ApiPropertyOptional() @IsOptional() @IsString() @MinLength(1) name?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MinLength(1) slug?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MinLength(1) displayName?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() unit?: string;
  @ApiPropertyOptional({ enum: FILTER_TYPES }) @IsOptional() @IsIn(FILTER_TYPES) filterType?: FilterType;
  @ApiPropertyOptional({ enum: INPUT_TYPES })  @IsOptional() @IsIn(INPUT_TYPES)  inputType?: InputType;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isGlobal?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isFiltrable?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isRequired?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isActive?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(0) sortOrder?: number;
}

export class CreateAttributeValueDto {
  @ApiProperty({ example: 'Gold' }) @IsString() @MinLength(1) value!: string;
  @ApiProperty({ example: 'طلای زرد' }) @IsString() @MinLength(1) label!: string;
  @ApiProperty({ example: 'gold' }) @IsString() @MinLength(1) slug!: string;
  @ApiPropertyOptional({ example: '#FFD700' }) @IsOptional() @IsString() colorHex?: string;
  @ApiPropertyOptional({ example: 18 }) @IsOptional() numericVal?: number;
  @ApiPropertyOptional({ default: 0 }) @IsOptional() @IsInt() @Min(0) sortOrder?: number;
}

export class UpdateAttributeValueDto {
  @ApiPropertyOptional() @IsOptional() @IsString() value?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() label?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() slug?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() colorHex?: string;
  @ApiPropertyOptional() @IsOptional() numericVal?: number;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(0) sortOrder?: number;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isActive?: boolean;
}

export class LinkCategoryAttributeDto {
  @ApiProperty() @IsString() categoryId!: string;
  @ApiPropertyOptional({ default: 0 }) @IsOptional() @IsInt() @Min(0) sortOrder?: number;
}
