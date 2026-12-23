import { Module } from '@nestjs/common';
import { FileContentController } from './file-content.controller';
import { FilesController } from './files.controller';
import { FilesService } from './files.service';

@Module({
  controllers: [FilesController, FileContentController],
  providers: [FilesService],
})
export class FilesModule {}
