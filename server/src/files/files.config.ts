import * as path from 'node:path';

/**
 * Папка с HTML-файлами.
 * По умолчанию — корень проекта (на уровень выше папки server, из которой
 * запускаются npm-скрипты). Можно переопределить переменной окружения FILES_DIR
 * (абсолютный путь или путь относительно текущей рабочей директории).
 */
export const FILES_DIR: string = path.resolve(
  process.cwd(),
  process.env.FILES_DIR ?? '..',
);
