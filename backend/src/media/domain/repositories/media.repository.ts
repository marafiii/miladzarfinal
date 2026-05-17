import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/prisma/prisma.service.js';
import type {
  CreateMediaInput,
  MediaRepositoryPort,
  UpdateAfterProcessingInput,
} from '../interfaces/media-repository.interface.js';
import { MediaEntity, type MediaStatus } from '../models/entities/media.entity.js';

@Injectable()
export class MediaRepository implements MediaRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<MediaEntity | null> {
    const row = await this.prisma.media.findUnique({ where: { id } });
    return row ? this.map(row) : null;
  }

  async create(input: CreateMediaInput): Promise<MediaEntity> {
    const row = await this.prisma.media.create({
      data: {
        bucket:       input.bucket,
        filePath:     input.filePath,
        fileName:     input.fileName,
        originalName: input.originalName,
        mimeType:     input.mimeType,
        extension:    input.extension,
        size:         input.size,
        altText:      input.altText ?? null,
        urlOriginal:  input.urlOriginal ?? null,
        status:       'PENDING',
      },
    });
    return this.map(row);
  }

  async updateStatus(id: string, status: MediaStatus): Promise<void> {
    await this.prisma.media.update({ where: { id }, data: { status } });
  }

  async updateAfterProcessing(
    id: string,
    input: UpdateAfterProcessingInput,
  ): Promise<MediaEntity> {
    const row = await this.prisma.media.update({
      where: { id },
      data: {
        width:        input.width,
        height:       input.height,
        urlThumbnail: input.urlThumbnail,
        urlMedium:    input.urlMedium,
        urlLarge:     input.urlLarge,
        status:       input.status,
      },
    });
    return this.map(row);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.media.delete({ where: { id } });
  }

  private map(row: {
    id: string; disk: string; bucket: string; filePath: string;
    fileName: string; originalName: string; mimeType: string;
    extension: string; size: number; width: number | null;
    height: number | null; altText: string | null; status: string;
    urlOriginal: string | null; urlThumbnail: string | null;
    urlMedium: string | null; urlLarge: string | null;
    createdAt: Date; updatedAt: Date;
  }): MediaEntity {
    return new MediaEntity(
      row.id, row.disk, row.bucket, row.filePath, row.fileName,
      row.originalName, row.mimeType, row.extension, row.size,
      row.width, row.height, row.altText, row.status as MediaStatus,
      row.urlOriginal, row.urlThumbnail, row.urlMedium, row.urlLarge,
      row.createdAt, row.updatedAt,
    );
  }
}
