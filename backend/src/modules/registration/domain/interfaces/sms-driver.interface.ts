export const SMS_DRIVER = Symbol('SMS_DRIVER');

export interface SmsDriverPort {
  sendOtp(to: string, code: string): Promise<void>;
}
