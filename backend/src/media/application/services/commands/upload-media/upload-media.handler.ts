import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { v4 as uuidv4 } from 'uuid';
import { extname } from 'path';
import {
  MEDIA_REPOSITORY,
  type MediaRepositoryPort,
} from '../../../../domain/interfaces/media-repository.interface.js';
import { MediaEntity } from '../../../../domain/models/entities/media.entity.js';
import { MinioService } from '../../../../../storage/minio.service.js';
import { ImageProcessorService } from '../../../../../image-processing/image-processor.service.js';
import {
  JOB_PROCESS_MEDIA,
  QUEUE_IMAGE_PROCESSING,
  type ProcessMediaJobData,
} from '../../../../../queue/queue.constants.js';
import { UploadMediaCommand } from './upload-media.command.js';

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const MAX_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB
const DEFAULT_BUCKET  = 'miladzar';

@CommandHandler(UploadMediaCommand)
@Injectable()
export class UploadMediaHandler
  implements ICommandHandler<UploadMediaCommand, MediaEntity>
{
  constructor(
    @Inject(MEDIA_REPOSITORY)    private readonly mediaRepo: MediaRepositoryPort,
    private readonly storage: MinioService,
    private readonly imageProcessor: ImageProcessorService,
    @InjectQueue(QUEUE_IMAGE_PROCESSING) private readonly queue: Queue,
  ) {}

  async execute(command: UploadMediaCommand): Promise<MediaEntity> {
    // ─── Validation ────────────────────────────────────────────────────────────
    if (!ALLOWED_MIME.has(command.mimeType)) {
      throw new BadRequestException(
        `فرمت فایل مجاز نیست. فرمت‌های مجاز: ${[...ALLOWED_MIME].join(', ')}`,
      );
    }
    if (command.size > MAX_SIZE_BYTES) {
      throw new BadRequestException('حجم فایل بیش از ۲۰ مگابایت است.');
    }

    await this.imageProcessor.validateImage(command.buffer);

    // ─── Build paths ───────────────────────────────────────────────────────────
    const ext         = extname(command.originalName).toLowerCase() || '.jpg';
    const fileHash    = uuidv4().replace(/-/g, '');
    const fileName    = `${fileHash}${ext}`;
    const basePath    = `${command.context}/${command.contextId}/${fileHash}`;
    const originalPath = `${basePath}-original${ext}`;

    // ─── Upload original ───────────────────────────────────────────────────────
    await this.storage.ensureBucketExists(DEFAULT_BUCKET);
    const { url: urlOriginal } = await this.storage.upload(
      DEFAULT_BUCKET,
      originalPath,
      command.buffer,
      command.mimeType,
    );

    // ─── Persist Media record ─────────────────────────────────────────────────
    const media = await this.mediaRepo.create({
      bucket:       DEFAULT_BUCKET,
      filePath:     originalPath,
      fileName,
      originalName: command.originalName,
      mimeType:     command.mimeType,
      extension:    ext.replace('.', ''),
      size:         command.size,
      altText:      command.altText,
      urlOriginal,
    });

    // ─── Dispatch async processing job ────────────────────────────────────────
    const jobData: ProcessMediaJobData = {
      mediaId:         media.id,
      bucket:          DEFAULT_BUCKET,
      originalPath,
      baseStoragePath: basePath,
    };
    await this.queue.add(JOB_PROCESS_MEDIA, jobData, {
      attempts:    3,
      backoff:     { type: 'exponential', delay: 2000 },
      removeOnComplete: 100,
      removeOnFail:     50,
    });

    return media;
  }
}
