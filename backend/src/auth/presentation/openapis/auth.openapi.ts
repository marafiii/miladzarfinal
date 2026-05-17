import { ApiProperty } from '@nestjs/swagger';
import { ApiMetaOpenapi } from './api-meta.openapi.js';

// ─── Register with Credentials ───────────────────────────────────────────────

class RegisterWithCredentialsDataOpenapi {
  @ApiProperty({ example: 'clxyz1234abcd', description: 'شناسه کاربر ایجادشده' })
  userId!: string;
}

export class RegisterWithCredentialsResponseOpenapi {
  @ApiProperty({ type: RegisterWithCredentialsDataOpenapi })
  data!: RegisterWithCredentialsDataOpenapi;

  @ApiProperty({ type: ApiMetaOpenapi })
  meta!: ApiMetaOpenapi;
}

// ─── Send Registration OTP ───────────────────────────────────────────────────

class SendRegistrationOtpDataOpenapi {
  @ApiProperty({ example: true, description: 'OTP با موفقیت ارسال شد' })
  sent!: true;
}

export class SendRegistrationOtpResponseOpenapi {
  @ApiProperty({ type: SendRegistrationOtpDataOpenapi })
  data!: SendRegistrationOtpDataOpenapi;

  @ApiProperty({ type: ApiMetaOpenapi })
  meta!: ApiMetaOpenapi;
}

// ─── Complete Registration with Phone ────────────────────────────────────────

class CompleteRegistrationWithPhoneDataOpenapi {
  @ApiProperty({ example: 'clxyz1234abcd', description: 'شناسه کاربر ایجادشده' })
  userId!: string;
}

export class CompleteRegistrationWithPhoneResponseOpenapi {
  @ApiProperty({ type: CompleteRegistrationWithPhoneDataOpenapi })
  data!: CompleteRegistrationWithPhoneDataOpenapi;

  @ApiProperty({ type: ApiMetaOpenapi })
  meta!: ApiMetaOpenapi;
}

// ─── Check Phone Availability ────────────────────────────────────────────────

class CheckPhoneAvailabilityDataOpenapi {
  @ApiProperty({ example: true, description: 'آیا شماره قابل ثبت است' })
  available!: boolean;

  @ApiProperty({
    example: '+989121234567',
    nullable: true,
    description: 'شماره نرمال‌سازی‌شده یا null در صورت نامعتبر بودن',
  })
  normalizedPhone!: string | null;
}

export class CheckPhoneAvailabilityResponseOpenapi {
  @ApiProperty({ type: CheckPhoneAvailabilityDataOpenapi })
  data!: CheckPhoneAvailabilityDataOpenapi;

  @ApiProperty({ type: ApiMetaOpenapi })
  meta!: ApiMetaOpenapi;
}
