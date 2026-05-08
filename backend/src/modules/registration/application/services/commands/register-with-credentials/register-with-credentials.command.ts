export class RegisterWithCredentialsCommand {
  constructor(
    public readonly username: string,
    public readonly password: string,
  ) {}
}
