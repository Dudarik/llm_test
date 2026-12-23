import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { promises as fs } from 'node:fs';
import * as path from 'node:path';
import { FILES_DIR } from './files.config';
import { HtmlFileInfo } from './files.types';

@Injectable()
export class FilesService {
  private readonly logger = new Logger(FilesService.name);

  /**
   * Читает папку при каждом запросе, поэтому новые файлы попадают в меню
   * без перезапуска сервера.
   */
  async listHtmlFiles(): Promise<HtmlFileInfo[]> {
    let entries: import('node:fs').Dirent[];
    try {
      entries = await fs.readdir(FILES_DIR, { withFileTypes: true });
    } catch (error) {
      this.logger.error(`Не удалось прочитать папку ${FILES_DIR}`, error as Error);
      throw new InternalServerErrorException(
        `Не удалось прочитать папку с файлами: ${FILES_DIR}`,
      );
    }

    const htmlFiles = entries.filter(
      (entry) => entry.isFile() && /\.html?$/i.test(entry.name),
    );

    const infos = await Promise.all(
      htmlFiles.map(async (entry): Promise<HtmlFileInfo | null> => {
        try {
          const stat = await fs.stat(path.join(FILES_DIR, entry.name));
          return { name: entry.name, size: stat.size, modifiedAt: stat.mtimeMs };
        } catch {
          // Файл могли удалить между readdir и stat — просто пропускаем.
          return null;
        }
      }),
    );

    return infos
      .filter((info): info is HtmlFileInfo => info !== null)
      .sort((a, b) =>
        a.name.localeCompare(b.name, 'ru', { numeric: true, sensitivity: 'base' }),
      );
  }
}
