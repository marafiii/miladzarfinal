import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Minio from 'minio';
import type { StorageDriverPort, UploadResult } from './interfaces/storage-driver.interface.js';

@Injectable()
export class MinioService implements StorageDriverPort, OnModuleInit {
  private readonly logger = new Logger(MinioService.name);
  private readonly client: Minio.Client;
  private readonly cdnBase: string;

  constructor(private readonly config: ConfigService) {
    this.client = new Minio.Client({
      endPoint:  this.config.getOrThrow<string>('MINIO_ENDPOINT'),
      port:      parseInt(this.config.get<string>('MINIO_PORT', '9000')),
      useSSL:    this.config.get<string>('MINIO_USE_SSL', 'false') === 'true',
      accessKey: this.config.getOrThrow<string>('MINIO_ACCESS_KEY'),
      secretKey: this.config.getOrThrow<string>('MINIO_SECRET_KEY'),
    });

    this.cdnBase = this.config.getOrThrow<string>('CDN_BASE_URL').replace(/\/$/, '');
  }

  async onModuleInit(): Promise<void> {
    const defaultBucket = this.config.get<string>('MINIO_DEFAULT_BUCKET', 'miladzar');
    await this.ensureBucketExists(defaultBucket);
    this.logger.log(`MinIO connected — default bucket: ${defaultBucket}`);
  }

  async upload(
    bucket: string,
    filePath: string,
    buffer: Buffer,
    mimeType: string,
  ): Promise<UploadResult> {
    await this.client.putObject(bucket, filePath, buffer, buffer.length, {
      'Content-Type': mimeType,
    });
    return { bucket, filePath, url: this.publicUrl(bucket, filePath) };
  }

  async download(bucket: string, filePath: string): Promise<Buffer> {
    const stream = await this.client.getObject(bucket, filePath);
    return new Promise<Buffer>((resolve, reject) => {
      const chunks: Buffer[] = [];
      stream.on('data', (chunk: Buffer) => chunks.push(chunk));
      stream.on('end', () => resolve(Buffer.concat(chunks)));
      stream.on('error', reject);
    });
  }

  async delete(bucket: string, filePath: string): Promise<void> {
    await this.client.removeObject(bucket, filePath);
  }

  publicUrl(bucket: string, filePath: string): string {
    return `${this.cdnBase}/${bucket}/${filePath}`;
  }

  async ensureBucketExists(bucket: string): Promise<void> {
    const exists = await this.client.bucketExists(bucket);
    if (!exists) {
      await this.client.makeBucket(bucket, 'us-east-1');
      this.logger.log(`Bucket created: ${bucket}`);
    }
  }
}
