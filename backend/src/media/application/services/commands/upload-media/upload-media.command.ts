export class UploadMediaCommand {
  constructor(
    public readonly buffer: Buffer,
    public readonly originalName: string,
    public readonly mimeType: string,
    public readonly size: number,
    /** Storage sub-folder: products | categories | collections */
    public readonly context: string,
    public readonly contextId: string,
    public readonly altText: string | null,
  ) {}
}
