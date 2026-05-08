export class CompleteRegistrationWithPhoneCommand {
  constructor(
    public readonly phone: string,
    public readonly code: string,
  ) {}
}
