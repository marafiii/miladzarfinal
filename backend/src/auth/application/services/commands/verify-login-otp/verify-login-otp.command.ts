export class VerifyLoginOtpCommand {
  constructor(
    public readonly phone: string,
    public readonly code: string,
  ) {}
}
