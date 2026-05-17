import { OTP_PURPOSE } from '../models/enums/otp-purpose.enum.js';

export const OTP_VERIFICATION_REPOSITORY = Symbol(
  'OTP_VERIFICATION_REPOSITORY',
);

export interface ActiveOtpRecord {
  id: string;
  codeHash: string;
  expiresAt: Date;
  failedAttempts: number;
}

export interface OtpVerificationRepositoryPort {
  create(
    phone: string,
    codeHash: string,
    expiresAt: Date,
    purpose: OTP_PURPOSE,
  ): Promise<{ id: string }>;
  findLatestActive(
    phone: string,
    purpose: OTP_PURPOSE,
  ): Promise<ActiveOtpRecord | null>;
  consume(id: string): Promise<void>;
  incrementFailedAttempts(id: string): Promise<void>;
}
