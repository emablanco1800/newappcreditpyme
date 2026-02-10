import { Module } from '@nestjs/common';
import { UserService } from './users.service';
import { UserController } from './users.controller';
import { CompaniesModule } from 'src/companies/companies.module';


@Module({
  imports: [CompaniesModule],
  controllers: [UserController],
  providers: [UserService],
    exports: [UserService], 
})
export class UsersModule {}
