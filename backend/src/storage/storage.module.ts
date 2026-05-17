import { Global, Module } from '@nestjs/common';
import { MinioService } from './minio.service.js';
import { STORAGE_DRIVER } from './interfaces/storage-driver.interface.js';

@Global()
@Module({
  providers: [
    MinioService,
    { provide: STORAGE_DRIVER, useClass: MinioService },
  ],
  exports: [STORAGE_DRIVER, MinioService],
})
export class StorageModule {}
