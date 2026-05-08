import { Injectable, Logger } from '@nestjs/common';
import type { SmsDriverPort } from '../../../domain/interfaces/sms-driver.interface.js';

/** Dev/test driver — does not send real SMS. */
@Injectable()
export class StubSmsDriver implements SmsDriverPort {
  private readonly logger = new Logger(StubSmsDriver.name);

  sendOtp(to: string, code: string): Promise<void> {
    this.logger.log(`[STUB SMS] to=${to} otp=${code}`);
    return Promise.resolve();
  }
}
