import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCategoryDto {
  @ApiProperty({ example: 'Necklace', description: 'نام دسته‌بندی' })
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  name!: string;

  @ApiPropertyOptional({
    example: 'necklace',
    description: 'اسلاگ URL — اگر خالی باشد به‌صورت خودکار از name تولید می‌شود',
  })
  @IsOptional()
  @IsString()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { message: 'slug_format' })
  @MaxLength(160)
  slug?: string;

  @ApiPropertyOptional({ example: null, description: 'شناسه دسته‌بندی والد' })
  @IsOptional()
  @IsString()
  parentId?: string | null;

  @ApiPropertyOptional({ example: 'https://cdn.example.com/necklace.jpg' })
  @IsOptional()
  @IsUrl()
  @MaxLength(500)
  image?: string | null;

  @ApiPropertyOptional({ example: 'All types of necklaces' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string | null;

  @ApiPropertyOptional({ example: 1, default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @ApiPropertyOptional({ example: true, default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
