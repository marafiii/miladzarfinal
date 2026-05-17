import { Type } from 'class-transformer';
import {
  IsArray, IsBoolean, IsIn, IsInt, IsNumber, IsOptional, IsString,
  MaxLength, Min, MinLength, ValidateNested,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';

class AttributeValueRefDto {
  @ApiProperty() @IsString() attributeId!: string;
  @ApiProperty() @IsString() attributeValueId!: string;
}

export class CreateProductDto {
  @ApiProperty({ example: 'انگشتر طلای الماس' }) @IsString() @MinLength(1) @MaxLength(500) name!: string;
  @ApiProperty({ example: 'gold-diamond-ring' }) @IsString() @MinLength(1) slug!: string;
  @ApiPropertyOptional() @IsOptional() @IsString() sku?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() categoryId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() brandId?: string;

  @ApiPropertyOptional({ example: 12000000 }) @IsOptional() @IsNumber() @Min(0) basePrice?: number;
  @ApiPropertyOptional({ example: 10000000 }) @IsOptional() @IsNumber() @Min(0) salePrice?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(0) costPrice?: number;
  @ApiPropertyOptional({ default: 'IRR' }) @IsOptional() @IsString() currency?: string;
  @ApiPropertyOptional({ default: 0 }) @IsOptional() @IsInt() @Min(0) stockQuantity?: number;

  @ApiPropertyOptional({ enum: ['IN_STOCK','OUT_OF_STOCK','PRE_ORDER','READY_TO_SHIP'], default: 'IN_STOCK' })
  @IsOptional() @IsIn(['IN_STOCK','OUT_OF_STOCK','PRE_ORDER','READY_TO_SHIP'])
  availability?: string;

  @ApiPropertyOptional({ enum: ['MEN','WOMEN','KIDS','UNISEX'] })
  @IsOptional() @IsIn(['MEN','WOMEN','KIDS','UNISEX'])
  gender?: string;

  @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(0) goldWeight?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(0) totalWeight?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() @Min(0) stoneWeight?: number;

  @ApiPropertyOptional({ default: true }) @IsOptional() @IsBoolean() isActive?: boolean;
  @ApiPropertyOptional({ default: false }) @IsOptional() @IsBoolean() isFeatured?: boolean;
  @ApiPropertyOptional({ default: false }) @IsOptional() @IsBoolean() isNewArrival?: boolean;
  @ApiPropertyOptional({ default: false }) @IsOptional() @IsBoolean() hasDiscount?: boolean;

  @ApiPropertyOptional() @IsOptional() @IsString() metaTitle?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() metaDescription?: string;
  @ApiPropertyOptional({ default: 0 }) @IsOptional() @IsInt() @Min(0) sortOrder?: number;

  @ApiPropertyOptional({ type: [AttributeValueRefDto] })
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => AttributeValueRefDto)
  attributeValues?: AttributeValueRefDto[];

  @ApiPropertyOptional({ type: [String], example: ['collection-id-1'] })
  @IsOptional() @IsArray() @IsString({ each: true })
  collectionIds?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional() @IsArray() @IsString({ each: true })
  tagIds?: string[];
}

export class UpdateProductDto extends PartialType(CreateProductDto) {}
