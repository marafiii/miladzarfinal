export class SortProductImagesCommand {
  constructor(public readonly items: { id: string; sortOrder: number }[]) {}
}
