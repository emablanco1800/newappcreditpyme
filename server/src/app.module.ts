import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { CompaniesModule } from './companies/companies.module';
import { CreditApplicationsModule } from './credit-applications/credit-applications.module';
import { FilesModule } from './files/files.module';
import { ConfigModule } from '@nestjs/config';
import { SignaturesModule } from './signatures/signatures.module';

@Module({
  imports: [
    UsersModule,
    PrismaModule,
    AuthModule,
    CompaniesModule,
    CreditApplicationsModule,
    ConfigModule.forRoot({ isGlobal: true }),
  FilesModule,
  SignaturesModule,

  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
