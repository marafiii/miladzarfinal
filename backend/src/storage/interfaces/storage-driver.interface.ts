export const STORAGE_DRIVER = Symbol('STORAGE_DRIVER');

export interface UploadResult {
  bucket: string;
  filePath: string;
  url: string;
}

export interface StorageDriverPort {
  upload(
    bucket: string,
    filePath: string,
    buffer: Buffer,
    mimeType: string,
  ): Promise<UploadResult>;

  download(bucket: string, filePath: string): Promise<Buffer>;

  delete(bucket: string, filePath: string): Promise<void>;

  /** Returns public CDN URL (via Nginx reverse proxy) */
  publicUrl(bucket: string, filePath: string): string;

  ensureBucketExists(bucket: string): Promise<void>;
}
