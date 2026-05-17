export class CreateCategoryCommand {
  constructor(
    public readonly name: string,
    public readonly slug: string | null,
    public readonly parentId: string | null,
    public readonly image: string | null,
    public readonly description: string | null,
    public readonly sortOrder: number,
    public readonly isActive: boolean,
  ) {}
}
