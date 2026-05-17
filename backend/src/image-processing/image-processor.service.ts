import { Injectable, Logger } from '@nestjs/common';
import sharp from 'sharp';
import {
  SIZE_CONFIGS,
  type ImageFormat,
  type ImageSize,
  type ProcessedVariant,
  type ProcessingResult,
} from './types/image-variants.types.js';

const FORMATS: ImageFormat[] = ['avif', 'webp', 'jpg'];

@Injectable()
export class ImageProcessorService {
  private readonly logger = new Logger(ImageProcessorService.name);

  async process(inputBuffer: Buffer): Promise<ProcessingResult> {
    // Strip metadata once and get dimensions
    const base = sharp(inputBuffer).rotate(); // auto-orient via EXIF
    const meta = await base.metadata();

    const width  = meta.width  ?? 0;
    const height = meta.height ?? 0;

    const variants: ProcessedVariant[] = [];

    for (const [sizeName, cfg] of Object.entries(SIZE_CONFIGS) as [ImageSize, typeof SIZE_CONFIGS[ImageSize]][]) {
      // Only upscale if source is smaller (withoutEnlargement)
      // Don't call .withMetadata() → strips EXIF for privacy + size
      const resized = sharp(inputBuffer)
        .rotate()
        .resize({ width: cfg.width, withoutEnlargement: true });

      const [avifBuf, webpBuf, jpgBuf] = await Promise.all([
        resized.clone().avif({ quality: cfg.quality, effort: 4 }).toBuffer(),
        resized.clone().webp({ quality: cfg.quality }).toBuffer(),
        resized.clone().jpeg({ quality: cfg.quality, progressive: true, mozjpeg: true }).toBuffer(),
      ]);

      variants.push(
        { size: sizeName, format: 'avif', buffer: avifBuf, mimeType: 'image/avif', ext: '.avif' },
        { size: sizeName, format: 'webp', buffer: webpBuf, mimeType: 'image/webp', ext: '.webp' },
        { size: sizeName, format: 'jpg',  buffer: jpgBuf,  mimeType: 'image/jpeg', ext: '.jpg'  },
      );
    }

    this.logger.debug(
      `Processed image ${width}×${height} → ${variants.length} variants`,
    );

    return { meta: { width, height }, variants };
  }

  /** Validate a raw upload buffer is a real image */
  async validateImage(buffer: Buffer): Promise<void> {
    const meta = await sharp(buffer).metadata();
    if (!meta.width || !meta.height) {
      throw new Error('Invalid image: could not read dimensions.');
    }
    // Confirm it's one of the supported formats
    const allowed = ['jpeg', 'png', 'webp', 'avif', 'gif', 'tiff'];
    if (!meta.format || !allowed.includes(meta.format)) {
      throw new Error(`Unsupported image format: ${meta.format}`);
    }
  }
}
