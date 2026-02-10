import { Test, TestingModule } from '@nestjs/testing';
import { CompanyController } from './companies.controller';
import { CompanyService } from './companies.service';

describe('CompaniesController', () => {
  let controller: CompanyController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CompanyController],
      providers: [CompanyService],
    }).compile();

    controller = module.get<CompanyController>(CompanyController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
