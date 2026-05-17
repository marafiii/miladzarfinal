import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { SmsDriverPort } from '../../../domain/interfaces/sms-driver.interface.js';

@Injectable()
export class MellipayamakSmsDriver implements SmsDriverPort {
  private readonly logger = new Logger(MellipayamakSmsDriver.name);

  constructor(private readonly config: ConfigService) {}

  async sendOtp(to: string, code: string): Promise<void> {
    const sendUrl = this.config.get<string>('MELLIPAYAMAK_OTP_URL');
    if (!sendUrl) {
      throw new InternalServerErrorException(
        'MELLIPAYAMAK_OTP_URL is not configured.',
      );
    }
    const body = {
      to,
      code,
      patternCode: this.config.get<string>('MELLIPAYAMAK_OTP_PATTERN_CODE', ''),
    };

    const payload = JSON.stringify(body);
    const res = await fetch(sendUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: payload,
    });

    if (!res.ok) {
      const errorBody = await res.text();
      this.logger.warn(`Mellipayamak OTP HTTP ${res.status}: ${errorBody}`);
      throw new Error(`SMS gateway HTTP error: ${res.status}`);
    }
  }
}
