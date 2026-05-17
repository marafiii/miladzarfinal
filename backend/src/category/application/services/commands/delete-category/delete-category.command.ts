export class DeleteCategoryCommand {
  constructor(
    public readonly id: string,
    /** اگر true باشد، تمام زیردسته‌ها هم حذف می‌شوند */
    public readonly cascade: boolean = false,
  ) {}
}
