import type { MediaEntity, MediaStatus } from '../models/entities/media.entity.js';

export const MEDIA_REPOSITORY = Symbol('MEDIA_REPOSITORY');

export interface CreateMediaInput {
  bucket: string;
  filePath: string;
  fileName: string;
  originalName: string;
  mimeType: string;
  extension: string;
  size: number;
  altText?: string | null;
  urlOriginal?: string | null;
}

export interface UpdateAfterProcessingInput {
  width: number;
  height: number;
  urlThumbnail: string;
  urlMedium: string;
  urlLarge: string;
  status: MediaStatus;
}

export interface MediaRepositoryPort {
  findById(id: string): Promise<MediaEntity | null>;
  create(input: CreateMediaInput): Promise<MediaEntity>;
  updateStatus(id: string, status: MediaStatus): Promise<void>;
  updateAfterProcessing(id: string, input: UpdateAfterProcessingInput): Promise<MediaEntity>;
  delete(id: string): Promise<void>;
}
