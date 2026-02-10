import { PartialType } from '@nestjs/swagger';
import { CreateCreditApplicationDto } from './create-credit-application.dto';

export class UpdateCreditApplicationDto extends PartialType(CreateCreditApplicationDto) {}
