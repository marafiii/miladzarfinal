import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ApiMetaOpenapi } from '../../../auth/presentation/openapis/api-meta.openapi.js';

export class CategoryNodeOpenapi {
  @ApiProperty({ example: 'clx1234abcd' })
  id!: string;

  @ApiProperty({ example: 'Necklace' })
  name!: string;

  @ApiProperty({ example: 'necklace' })
  slug!: string;

  @ApiPropertyOptional({ example: null, nullable: true })
  parentId!: string | null;

  @ApiPropertyOptional({ example: 'https://cdn.example.com/necklace.jpg', nullable: true })
  image!: string | null;

  @ApiPropertyOptional({ example: 'All types of necklaces', nullable: true })
  description!: string | null;

  @ApiProperty({ example: 1 })
  sortOrder!: number;

  @ApiProperty({ example: true })
  isActive!: boolean;

  @ApiProperty({ example: '2026-05-16T18:00:00.000Z' })
  createdAt!: Date;

  @ApiProperty({ example: '2026-05-16T18:00:00.000Z' })
  updatedAt!: Date;

  @ApiProperty({ type: () => [CategoryNodeOpenapi] })
  children!: CategoryNodeOpenapi[];
}

export class CategoryTreeResponseOpenapi {
  @ApiProperty({ type: [CategoryNodeOpenapi] })
  data!: CategoryNodeOpenapi[];

  @ApiProperty({ type: ApiMetaOpenapi })
  meta!: ApiMetaOpenapi;
}

export class SingleCategoryResponseOpenapi {
  @ApiProperty({ type: CategoryNodeOpenapi })
  data!: CategoryNodeOpenapi;

  @ApiProperty({ type: ApiMetaOpenapi })
  meta!: ApiMetaOpenapi;
}
