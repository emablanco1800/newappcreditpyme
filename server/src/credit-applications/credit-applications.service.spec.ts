import { Test, TestingModule } from '@nestjs/testing';
import { CreditApplicationsService } from './credit-applications.service';

describe('CreditApplicationsService', () => {
  let service: CreditApplicationsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CreditApplicationsService],
    }).compile();

    service = module.get<CreditApplicationsService>(CreditApplicationsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
