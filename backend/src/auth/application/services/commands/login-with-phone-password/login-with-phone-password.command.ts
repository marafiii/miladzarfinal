export class LoginWithPhonePasswordCommand {
  constructor(
    public readonly phone: string,
    public readonly password: string,
  ) {}
}
