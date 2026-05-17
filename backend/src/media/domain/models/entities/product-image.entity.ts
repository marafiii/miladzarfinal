export class ProductImageEntity {
  constructor(
    public readonly id: string,
    public readonly productId: string,
    public readonly mediaId: string,
    public readonly sortOrder: number,
    public readonly isPrimary: boolean,
    public readonly createdAt: Date,
  ) {}
}
