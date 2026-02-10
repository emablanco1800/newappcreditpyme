import { ApiProperty } from '@nestjs/swagger';

export class SignatureResponseDto {
  @ApiProperty({
    description: 'ID of the signature',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'ID of the user who signed',
    example: 'a1b2c3d4-e5f6-7890-abcd-1234567890ef',
  })
  userId: string;

  @ApiProperty({
    description: 'ID of the associated credit application',
    example: 'f1e2d3c4-b5a6-7890-cdef-0987654321ab',
  })
  applicationId: string;

  @ApiProperty({
    description: 'URL of the signature image stored in Cloudinary',
    example: 'https://res.cloudinary.com/your-cloud/.../signature.png',
  })
  signatureData: string;

  @ApiProperty({
    description: 'Date and time when the signature was created',
    example: '2025-10-20T14:30:00.000Z',
  })
  signedAt: Date;
}
