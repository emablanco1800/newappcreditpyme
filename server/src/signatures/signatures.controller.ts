import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
} from '@nestjs/common';
import { SignaturesService } from './signatures.service';
import { CreateSignatureDto } from './dto/create-signature.dto';
import { UpdateSignatureDto } from './dto/update-signature.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';

@ApiTags('Signatures')
@Controller('signatures')
export class SignaturesController {
  constructor(private readonly signaturesService: SignaturesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a digital signature' })
  @ApiBody({
    type: CreateSignatureDto,
    description: 'Data required to create a digital signature',
  })
  @ApiResponse({ status: 201, description: 'Signature successfully created' })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  create(@Body() createSignatureDto: CreateSignatureDto) {
    return this.signaturesService.create(createSignatureDto);
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Get all signatures by user ID' })
  @ApiParam({ name: 'userId', description: 'ID of the user' })
  @ApiResponse({ status: 200, description: 'List of user signatures' })
  async findByUserId(@Param('userId') userId: string) {
    return this.signaturesService.findByUserId(userId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all digital signatures' })
  @ApiResponse({ status: 200, description: 'List of digital signatures' })
  findAll() {
    return this.signaturesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a digital signature by ID' })
  @ApiParam({ name: 'id', description: 'ID of the digital signature' })
  @ApiResponse({ status: 200, description: 'Signature found' })
  @ApiResponse({ status: 404, description: 'Signature not found' })
  findOne(@Param('id') id: string) {
    return this.signaturesService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a digital signature' })
  @ApiParam({ name: 'id', description: 'ID of the signature to update' })
  @ApiBody({
    type: UpdateSignatureDto,
    description: 'Fields to update in the digital signature',
  })
  @ApiResponse({ status: 200, description: 'Signature successfully updated' })
  @ApiResponse({ status: 404, description: 'Signature not found' })
  update(@Param('id') id: string, @Body() updateDto: UpdateSignatureDto) {
    return this.signaturesService.update(id, updateDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a digital signature' })
  @ApiParam({ name: 'id', description: 'ID of the signature to delete' })
  @ApiResponse({ status: 200, description: 'Signature successfully deleted' })
  @ApiResponse({ status: 404, description: 'Signature not found' })
  remove(@Param('id') id: string) {
    return this.signaturesService.remove(id);
  }
}
