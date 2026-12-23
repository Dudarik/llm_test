import { Controller, Get } from '@nestjs/common';
import { FilesService } from './files.service';
import { HtmlFileInfo } from './files.types';

@Controller('api/files')
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  /** GET /api/files — список HTML-файлов в папке. */
  @Get()
  list(): Promise<HtmlFileInfo[]> {
    return this.filesService.listHtmlFiles();
  }
}
