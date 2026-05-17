export type MediaStatus = 'PENDING' | 'PROCESSING' | 'READY' | 'FAILED';

export class MediaEntity {
  constructor(
    public readonly id: string,
    public readonly disk: string,
    public readonly bucket: string,
    public readonly filePath: string,
    public readonly fileName: string,
    public readonly originalName: string,
    public readonly mimeType: string,
    public readonly extension: string,
    public readonly size: number,
    public readonly width: number | null,
    public readonly height: number | null,
    public readonly altText: string | null,
    public readonly status: MediaStatus,
    public readonly urlOriginal: string | null,
    public readonly urlThumbnail: string | null,
    public readonly urlMedium: string | null,
    public readonly urlLarge: string | null,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
  ) {}
}
