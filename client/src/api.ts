import type { HtmlFileInfo } from './types';

/** Запрашивает у сервера актуальный список HTML-файлов. */
export async function fetchFiles(): Promise<HtmlFileInfo[]> {
  const response = await fetch('/api/files');
  if (!response.ok) {
    throw new Error(`сервер вернул ${response.status}`);
  }
  return (await response.json()) as HtmlFileInfo[];
}

/** URL содержимого файла на сервере. */
export function fileUrl(name: string): string {
  return `/files/${encodeURIComponent(name)}`;
}
