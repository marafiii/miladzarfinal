export class SortCategoriesCommand {
  constructor(
    public readonly items: { id: string; sortOrder: number }[],
  ) {}
}
