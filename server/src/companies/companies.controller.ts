import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { CompanyService } from './companies.service';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';

@Controller('companies')
export class CompanyController {
  constructor(private readonly companyService: CompanyService) {}


  // CREATE  ------------------------------------------------------
  @Post()
@ApiOperation({ summary: 'Create a new company' })
@ApiResponse({
  status: 201,
  description: 'The company has been successfully created.',
})
@ApiResponse({ status: 400, description: 'Bad Request.' })
  async create(@Body() createCompanyDto: CreateCompanyDto) {
    return this.companyService.create(createCompanyDto);
  }


  // GET ALL  ------------------------------------------------------
  @ApiOperation({ summary: 'Get all companies' })
  @ApiResponse({ status: 200, description: 'List of all companies.' })
  @Get()
  async findAll() {
    return this.companyService.findAll();
  }


  // companies.controller.ts
@Get('user/:userId')
async getCompanyByUser(@Param('userId') userId: string) {
  return this.companyService.findByUserId(userId);
}

  // GET ONE  ------------------------------------------------------
  @ApiOperation({ summary: 'Get a company by ID' })
  @ApiResponse({ status: 200, description: 'The company has been successfully fetched.' })
  @ApiResponse({ status: 404, description: 'Company not found.' })
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.companyService.findOne(id);
  }


  // UPDATE  ------------------------------------------------------
  @ApiOperation({ summary: 'Update a company by ID' })
  @ApiResponse({ status: 200, description: 'The company has been successfully updated.' })
  @ApiResponse({ status: 404, description: 'Company not found.' })
  @ApiResponse({ status: 400, description: 'Bad Request.' })
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateCompanyDto: UpdateCompanyDto) {
    return this.companyService.update(id, updateCompanyDto);
  }


  // DELETE  ------------------------------------------------------
  @ApiOperation({ summary: 'Delete a company by ID' })
  @ApiResponse({ status: 200, description: 'The company has been successfully deleted.' })
  @ApiResponse({ status: 404, description: 'Company not found.' })
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.companyService.remove(id);
  }
}
