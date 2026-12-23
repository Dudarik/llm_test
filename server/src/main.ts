import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { existsSync } from 'node:fs';
import * as path from 'node:path';
import { AppModule } from './app.module';
import { FILES_DIR } from './files/files.config';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.enableCors();

  // Продакшен-режим: если клиент собран (client/dist), сервер раздаёт и его.
  // Тогда всё приложение доступно на одном порту, без Vite.
  const clientDist = path.resolve(__dirname, '../../client/dist');
  if (existsSync(clientDist)) {
    app.useStaticAssets(clientDist, { prefix: '/', index: 'index.html' });
  }

  const port = Number(process.env.SERVER_PORT ?? 7057);
  await app.listen(port);

  const logger = new Logger('Bootstrap');
  logger.log(`Папка с HTML-файлами: ${FILES_DIR}`);
  logger.log(`Сервер запущен: http://localhost:${port}`);
  logger.log(`Список файлов:   http://localhost:${port}/api/files`);
}

void bootstrap();
