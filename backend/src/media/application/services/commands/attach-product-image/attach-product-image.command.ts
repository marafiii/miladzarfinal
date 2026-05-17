export class AttachProductImageCommand {
  constructor(
    public readonly productId: string,
    public readonly mediaId: string,
    public readonly sortOrder: number,
  ) {}
}
