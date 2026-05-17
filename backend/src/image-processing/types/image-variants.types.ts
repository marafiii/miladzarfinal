export type ImageFormat = 'avif' | 'webp' | 'jpg';

export type ImageSize = 'thumbnail' | 'medium' | 'large';

export interface SizeConfig {
  width: number;
  /** Sharp quality 1-100 */
  quality: number;
}

export const SIZE_CONFIGS: Record<ImageSize, SizeConfig> = {
  thumbnail: { width: 300,  quality: 70 },
  medium:    { width: 800,  quality: 75 },
  large:     { width: 1920, quality: 80 },
};

export interface ProcessedVariant {
  size: ImageSize;
  format: ImageFormat;
  buffer: Buffer;
  /** e.g. image/avif */
  mimeType: string;
  /** e.g. .avif */
  ext: string;
}

export interface ImageMeta {
  width: number;
  height: number;
}

export interface ProcessingResult {
  meta: ImageMeta;
  variants: ProcessedVariant[];
}
