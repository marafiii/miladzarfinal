export class ApplyDiscountCodeCommand {
  constructor(
    public readonly code: string,
    public readonly userId: string,
  ) {}
}
