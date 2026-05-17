export class ValidateDiscountCodeQuery {
  constructor(
    public readonly code: string,
    /** userId is required to check USER_SPECIFIC codes and double-use guard */
    public readonly userId: string,
  ) {}
}
