export class SetPrimaryImageCommand {
  constructor(
    public readonly productId: string,
    public readonly productImageId: string,
  ) {}
}
