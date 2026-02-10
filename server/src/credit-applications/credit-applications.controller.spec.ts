import { Test, TestingModule } from '@nestjs/testing';
import { CreditApplicationsController } from './credit-applications.controller';
import { CreditApplicationsService } from './credit-applications.service';

describe('CreditApplicationsController', () => {
  let controller: CreditApplicationsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CreditApplicationsController],
      providers: [CreditApplicationsService],
    }).compile();

    controller = module.get<CreditApplicationsController>(CreditApplicationsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
