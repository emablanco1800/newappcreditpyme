import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString, IsNumber, IsOptional, Min, Max, IsInt } from "class-validator";
import { Status } from "@prisma/client";


export class CreateCreditApplicationDto {

    @ApiProperty({ description: 'ID of the user applying for the credit', example: 'userId123' })
    @IsString()
    @IsNotEmpty()
    userId: string;

    @ApiProperty({ description: 'User credit report or document (optional)', example: 'creditReport.pdf', required: false })
    @IsString()
    @IsOptional()
    creditReport?: string;

    @ApiProperty({ description: 'Asset that secures the credit (optional)', example: 'car, house, etc.', required: false })
    @IsString()
    @IsOptional()
    secureAsset?: string;

    @ApiProperty({ description: 'User income proof document (optional)', example: 'proofOfIncome.pdf', required: false })
    @IsString()
    @IsOptional()
    proofOfIncome?: string;

    @ApiProperty({ description: 'Amount requested for the credit', example: 5000 })
    @IsNumber()
    @IsOptional()
    amount: number;


     @ApiProperty({ description: 'Loan term in months (6-48)', example: 30 })
    @IsInt()
    @Min(6)
    @Max(48)
    @IsOptional()
    months: number;

    @ApiProperty({ description: 'Calculated monthly payment', example: 1250000 })
    @IsNumber()
    @IsOptional()
    monthlyPayment: number;

    @ApiProperty({ description: 'Purpose of the credit', example: 'Equipment purchase' })
    @IsString()
    @IsOptional()
    purpose: string;

    @ApiProperty({ description: 'Status of the credit application (optional)', example: 'PENDING', required: false })
    @IsString()
    @IsOptional()
    status?: Status;

    @ApiProperty({ description: 'Digital signature of the applicant (optional)', example: 'digitalSignature123', required: false })
    @IsString()
    @IsOptional()
    signature?: string;
}
