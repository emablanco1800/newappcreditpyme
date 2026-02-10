import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, MinLength, IsString } from 'class-validator';
import { Role } from '@prisma/client';


export class CreateUserDto {
  @ApiProperty({ example: 'John' })
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ example: 'Doe' })
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ example: '+5493511234567', required: false })
  @IsOptional()
  mobilePhone?: string;

  @ApiProperty({ example: 'john.doe@example.com' })
  @IsEmail()
  email: string;

@ApiProperty({ example: 'john.doe@company.com', required: false })
  @IsOptional()
  @IsEmail()
  businessEmail?: string;

  @ApiProperty({ example: '40123456' })
  @IsOptional()
  dni?: string;

  @ApiProperty({ example: 'StrongPass123' })
  @MinLength(6)
  password: string;

  @ApiProperty({ enum: Role, default: Role.PYME })
  @IsOptional()
  role?: Role;

  @ApiProperty({ example: 'Project Manager', required: false })
  @IsOptional()
  jobTitle?: string;

  @ApiProperty({ example: 'uuid-of-company', required: false })
  @IsOptional()
  companyId?: string;

  @ApiProperty({ example: 'https://example.com/profile.jpg', required: false })
  @IsOptional()
  @IsString()
  profilePicture?: string;

  @ApiProperty({ example: 'Santa Fe', required: false })
@IsOptional()
@IsString()
province?: string;

@ApiProperty({ example: 'Avellaneda', required: false })
@IsOptional()
@IsString()
city?: string;

@ApiProperty({ example: 'Calle 311 662', required: false })
@IsOptional()
@IsString()
address?: string;


  
}
