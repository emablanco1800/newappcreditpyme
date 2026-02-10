import { Module } from '@nestjs/common';
import { SignaturesService } from './signatures.service';
import { SignaturesController } from './signatures.controller';
import { FilesModule } from 'src/files/files.module';
@Module({
  controllers: [SignaturesController],
  providers: [SignaturesService],
  imports: [FilesModule],
})
export class SignaturesModule {}
