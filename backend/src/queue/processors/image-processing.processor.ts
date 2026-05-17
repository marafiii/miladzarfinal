import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Inject, Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { ImageProcessorService } from '../../image-processing/image-processor.service.js';
import { MinioService } from '../../storage/minio.service.js';
import {
  JOB_PROCESS_MEDIA,
  QUEUE_IMAGE_PROCESSING,
  type ProcessMediaJobData,
} from '../queue.constants.js';
import { MEDIA_REPOSITORY, type MediaRepositoryPort } from '../../media/domain/interfaces/media-repository.interface.js';

@Processor(QUEUE_IMAGE_PROCESSING)
export class ImageProcessingProcessor extends WorkerHost {
  private readonly logger = new Logger(ImageProcessingProcessor.name);

  constructor(
    private readonly imageProcessor: ImageProcessorService,
    private readonly storage: MinioService,
    @Inject(MEDIA_REPOSITORY) private readonly mediaRepo: MediaRepositoryPort,
  ) {
    super();
  }

  async process(job: Job<ProcessMediaJobData>): Promise<void> {
    if (job.name !== JOB_PROCESS_MEDIA) return;

    const { mediaId, bucket, originalPath, baseStoragePath } = job.data;
    this.logger.log(`Processing media ${mediaId}`);

    try {
      await this.mediaRepo.updateStatus(mediaId, 'PROCESSING');

      // Download original from MinIO
      const originalBuffer = await this.storage.download(bucket, originalPath);

      // Validate and process
      await this.imageProcessor.validateImage(originalBuffer);
      const { meta, variants } = await this.imageProcessor.process(originalBuffer);

      // Upload all 9 variants to MinIO and collect paths
      const variantPaths: Record<string, string> = {};

      await Promise.all(
        variants.map(async (v) => {
          const path = `${baseStoragePath}-${v.size}${v.ext}`;
          await this.storage.upload(bucket, path, v.buffer, v.mimeType);
          variantPaths[`${v.size}_${v.format}`] = this.storage.publicUrl(bucket, path);
        }),
      );

      // Update media record with dimensions, variant URLs and status
      await this.mediaRepo.updateAfterProcessing(mediaId, {
        width:        meta.width,
        height:       meta.height,
        urlThumbnail: variantPaths['thumbnail_avif'],   // primary: AVIF
        urlMedium:    variantPaths['medium_avif'],
        urlLarge:     variantPaths['large_avif'],
        status:       'READY',
      });

      this.logger.log(`Media ${mediaId} processed successfully`);
    } catch (err) {
      this.logger.error(`Failed to process media ${mediaId}`, err);
      await this.mediaRepo.updateStatus(mediaId, 'FAILED');
      throw err;
    }
  }
}
