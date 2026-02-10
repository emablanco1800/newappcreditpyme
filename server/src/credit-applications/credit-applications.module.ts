import { Module } from '@nestjs/common';
import { CreditApplicationsService } from './credit-applications.service';
import { CreditApplicationsController } from './credit-applications.controller';

import { PrismaService } from 'prisma/prisma.service';
import { FilesModule } from 'src/files/files.module';

@Module({
  imports: [FilesModule],
  controllers: [CreditApplicationsController],
  providers: [CreditApplicationsService, PrismaService],
})
export class CreditApplicationsModule {}
