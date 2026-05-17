import { IsInt, IsUUID, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AttachProductImageDto {
  @ApiProperty({ example: 'uuid-of-media' })
  @IsUUID()
  mediaId!: string;

  @ApiProperty({ example: 1, default: 0 })
  @IsInt()
  @Min(0)
  sortOrder!: number;
}
