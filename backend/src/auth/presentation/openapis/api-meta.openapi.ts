import { ApiProperty } from '@nestjs/swagger';

export class ApiMetaOpenapi {
  @ApiProperty({ example: 200, description: 'HTTP status code' })
  status_code!: number;

  @ApiProperty({
    example: '2026-05-16T18:00:00.000Z',
    description: 'ISO 8601 timestamp',
  })
  timestamp!: string;
}
