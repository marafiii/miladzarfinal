import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import {
  MEDIA_REPOSITORY,
  type MediaRepositoryPort,
} from '../../../../domain/interfaces/media-repository.interface.js';
import { MinioService } from '../../../../../storage/minio.service.js';
import { DeleteMediaCommand } from './delete-media.command.js';

@CommandHandler(DeleteMediaCommand)
@Injectable()
export class DeleteMediaHandler
  implements ICommandHandler<DeleteMediaCommand, void>
{
  private readonly logger = new Logger(DeleteMediaHandler.name);

  constructor(
    @Inject(MEDIA_REPOSITORY) private readonly mediaRepo: MediaRepositoryPort,
    private readonly storage: MinioService,
  ) {}

  async execute(command: DeleteMediaCommand): Promise<void> {
    const media = await this.mediaRepo.findById(command.id);
    if (!media) throw new NotFoundException('فایل مدیا یافت نشد.');

    // Remove original and all variants from MinIO (best-effort)
    const pathsToDelete = [
      media.filePath,
      // Derive variant paths from original (remove -original.ext → -{size}.{format})
      ...['thumbnail', 'medium', 'large'].flatMap((s) =>
        ['.avif', '.webp', '.jpg'].map((ext) =>
          media.filePath.replace(/-original\.[^.]+$/, `-${s}${ext}`),
        ),
      ),
    ];

    await Promise.allSettled(
      pathsToDelete.map((p) =>
        this.storage.delete(media.bucket, p).catch((e) =>
          this.logger.warn(`Could not delete ${p}: ${e.message}`),
        ),
      ),
    );

    await this.mediaRepo.delete(command.id);
  }
}
