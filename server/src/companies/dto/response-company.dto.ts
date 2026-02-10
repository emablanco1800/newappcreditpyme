import { ApiProperty } from '@nestjs/swagger';

export class CompanyResponseDto {
  @ApiProperty({ example: 'e2f56a3d-9d31-42c5-9f90-61a1a8b1ad34' })
  id: string;

  @ApiProperty({ example: 'Tech Solutions Ltd.' })
  name: string;

  @ApiProperty({ example: 'Tech Solutions Limited' })
  legalName: string;

  @ApiProperty({ example: '30-12345678-9' })
  taxId: string;

  @ApiProperty({ example: '123 Main Street', required: false })
  address?: string;

  @ApiProperty({ example: 'Buenos Aires', required: false })
  city?: string;

  @ApiProperty({ example: 'Buenos Aires Province', required: false })
  province?: string;

  @ApiProperty({ example: 'Argentina', required: false })
  country?: string;

  @ApiProperty({ example: 'B1000', required: false })
  postalCode?: string;

  @ApiProperty({ example: 'Technology / IT', required: false })
  industry?: string;

  @ApiProperty({ example: '2025-10-08T20:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2025-10-08T20:00:00.000Z' })
  updatedAt: Date;
}
