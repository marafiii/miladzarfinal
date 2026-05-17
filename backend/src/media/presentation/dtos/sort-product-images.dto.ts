import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsInt, IsUUID, Min, ValidateNested } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

class SortItemDto {
  @ApiProperty() @IsUUID()  id!: string;
  @ApiProperty() @IsInt() @Min(0) sortOrder!: number;
}

export class SortProductImagesDto {
  @ApiProperty({ type: [SortItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => SortItemDto)
  items!: SortItemDto[];
}
