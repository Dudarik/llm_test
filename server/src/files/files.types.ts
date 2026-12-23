export interface HtmlFileInfo {
  /** Имя файла, например "qwen-4-max.html" */
  name: string;
  /** Размер в байтах */
  size: number;
  /** Время последнего изменения (мс с эпохи Unix) */
  modifiedAt: number;
}
