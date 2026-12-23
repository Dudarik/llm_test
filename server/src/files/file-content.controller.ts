import { Controller, Get, NotFoundException, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { promises as fs } from 'node:fs';
import * as path from 'node:path';
import { FILES_DIR } from './files.config';

/** Разрешённые расширения: сами страницы и ресурсы, которые они могут подключать. */
const ALLOWED_EXTENSIONS = new Set([
  '.html', '.htm', '.css', '.js', '.mjs', '.json', '.txt', '.xml', '.wasm',
  '.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.avif', '.ico',
  '.woff', '.woff2', '.ttf', '.otf',
  '.mp3', '.ogg', '.wav', '.mp4', '.webm',
]);

/** Каталоги проекта, которые не должны раздаваться (папка по умолчанию — корень проекта). */
const BLOCKED_TOP_LEVEL = new Set(['server', 'client', 'node_modules']);

@Controller('files')
export class FileContentController {
  /**
   * GET /files/<имя файла> — отдаёт содержимое HTML-страницы (или её ресурса).
   * Защита: только разрешённые расширения, запрет выхода за пределы папки,
   * скрытых файлов и служебных каталогов проекта.
   */
  @Get('*path')
  async serve(@Req() req: Request, @Res() res: Response): Promise<void> {
    const raw = (req.params as Record<string, string | string[]>)['path'];
    const relative = Array.isArray(raw) ? raw.join('/') : (raw ?? '');

    if (!relative || relative.includes('\0')) {
      throw new NotFoundException('Файл не найден');
    }

    const segments = relative.split('/').filter(Boolean);
    if (
      segments.length === 0 ||
      segments.some((s) => s.startsWith('.') || s.includes('\\')) ||
      BLOCKED_TOP_LEVEL.has(segments[0])
    ) {
      throw new NotFoundException('Файл не найден');
    }

    const extension = path.extname(segments[segments.length - 1]).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(extension)) {
      throw new NotFoundException('Файл не найден');
    }

    const absolute = path.resolve(FILES_DIR, ...segments);
    if (!absolute.startsWith(FILES_DIR + path.sep)) {
      throw new NotFoundException('Файл не найден');
    }

    let stat: import('node:fs').Stats;
    try {
      stat = await fs.stat(absolute);
    } catch {
      throw new NotFoundException('Файл не найден');
    }
    if (!stat.isFile()) {
      throw new NotFoundException('Файл не найден');
    }

    // no-cache: браузер каждый раз перепроверяет актуальность по ETag/Last-Modified,
    // поэтому изменённый файл сразу открывается в новой версии.
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(absolute, { dotfiles: 'deny' }, (error) => {
      if (error && !res.headersSent) {
        res.status(404).end();
      }
    });
  }
}
