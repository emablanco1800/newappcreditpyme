import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateCompanyDto {
  @ApiProperty({
    example: 'Tech Solutions Ltd.',
    description: 'The trade name of the company',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: 'Tech Solutions Limited',
    description: 'The legal name of the company',
  })
  @IsString()
  @IsNotEmpty()
  legalName: string;

  @ApiProperty({
    example: '30-12345678-9',
    description: 'The tax identification number (CUIT or equivalent)',
  })
  @IsString()
  @IsNotEmpty()
  taxId: string;

  @ApiProperty({
    example: '123 Main Street',
    description: 'Company address',
    required: false,
  })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiProperty({
    example: 'Buenos Aires',
    description: 'City where the company is located',
    required: false,
  })
  @IsString()
  @IsOptional()
  city?: string;

  @ApiProperty({
    example: 'Buenos Aires Province',
    description: 'Province or state of the company',
    required: false,
  })
  @IsString()
  @IsOptional()
  province?: string;

  @ApiProperty({
    example: 'Argentina',
    description: 'Country where the company operates',
    required: false,
  })
  @IsString()
  @IsOptional()
  country?: string;

  @ApiProperty({
    example: 'B1000',
    description: 'Postal code of the company location',
    required: false,
  })
  @IsString()
  @IsOptional()
  postalCode?: string;

  @ApiProperty({
    example: 'Technology / IT',
    description: 'Industry or business sector of the company',
    required: false,
  })
  @IsString()
  @IsOptional()
  industry?: string;
}
