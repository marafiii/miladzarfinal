export class UserEntity {
  constructor(
    public readonly id: string,
    public readonly username: string | null,
    public readonly phone: string | null,
    public readonly phoneVerifiedAt: Date | null,
  ) {}
}
