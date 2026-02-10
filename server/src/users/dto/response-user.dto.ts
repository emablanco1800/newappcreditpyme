import { ApiProperty } from '@nestjs/swagger';
// import { Role }  from '../../../generated/prisma';
import { Role } from '@prisma/client';


export class UserResponseDto {
  @ApiProperty({ example: 'e2f56a3d-9d31-42c5-9f90-61a1a8b1ad34' })
  id: string;

  @ApiProperty({ example: 'John' })
  firstName: string;

  @ApiProperty({ example: 'Doe' })
  lastName: string;

  @ApiProperty({ example: '+5493511234567', nullable: true })
  mobilePhone?: string;

  @ApiProperty({ example: 'john.doe@example.com' })
  email: string;

  @ApiProperty({ example: 'john.doe@company.com', nullable: true })
  businessEmail?: string;

  @ApiProperty({ example: '40123456' })
  dni: string;

  @ApiProperty({ example: 'PYME', enum: Role })
  role: Role;

  @ApiProperty({ example: 'Project Manager', nullable: true })
  jobTitle?: string;

  @ApiProperty({ example: 'uuid-of-company', nullable: true })
  companyId?: string;

  @ApiProperty({ example: '2025-10-08T20:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2025-10-08T20:00:00.000Z' })
  updatedAt: Date;
}
