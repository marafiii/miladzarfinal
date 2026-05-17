import { IsIn, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

const CONTEXTS = ['products', 'categories', 'collections'] as const;
export type MediaContext = typeof CONTEXTS[number];

export class UploadMediaDto {
  @ApiProperty({
    enum:        CONTEXTS,
    example:     'products',
    description: 'زمینه استفاده از فایل',
  })
  @IsIn(CONTEXTS)
  context!: MediaContext;

  @ApiProperty({ example: 'uuid-of-entity', description: 'شناسه entity مربوطه' })
  @IsUUID()
  contextId!: string;

  @ApiPropertyOptional({ example: 'گردنبند طلای زرد ۱۸ عیار' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  altText?: string;
}
