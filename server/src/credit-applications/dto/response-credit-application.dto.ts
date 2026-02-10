import { ApiProperty } from '@nestjs/swagger';

export class ResponseCreditApplicatioDto {
  @ApiProperty({
    description: 'Unique ID of the credit application',
    example: 'app12345',
  })
  id: string;

  @ApiProperty({
    description: 'ID of the user applying for the credit',
    example: 'userId123',
  })
  userId: string;

  @ApiProperty({
    description: 'User credit report or document URL',
    example: 'https://res.cloudinary.com/demo/creditReport.pdf',
  })
  creditReport: string;

  @ApiProperty({
    description: 'Asset that secures the credit (optional)',
    example: 'car',
    required: false,
  })
  secureAsset?: string;

  @ApiProperty({
    description: 'User income proof document URL (optional)',
    example: 'https://res.cloudinary.com/demo/proofOfIncome.pdf',
    required: false,
  })
  proofOfIncome?: string;

  @ApiProperty({
    description: 'Amount requested for the credit',
    example: 5000,
  })
  amount: number;

  @ApiProperty({ description: 'Loan term in months', example: 30 })
  months: number;

  @ApiProperty({ description: 'Calculated monthly payment', example: 1250000 })
  monthlyPayment: number;

  @ApiProperty({
    description: 'Purpose of the credit (optional)',
    example: 'Equipment purchase',
    required: false,
  })
  purpose?: string;

  @ApiProperty({
    description: 'Status of the credit application (optional)',
    example: 'pending',
    required: false,
  })
  status?: string;

  @ApiProperty({
    description:
      'Digital signature or confirmation of the applicant (optional)',
    example: 'digitalSignature123',
    required: false,
  })
  signarure?: string;

  @ApiProperty({
    description: 'Date and time when the application was created',
    example: '2025-10-16T18:00:00.000Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Date and time when the application was last updated',
    example: '2025-10-16T18:05:00.000Z',
  })
  updatedAt: Date;
}
