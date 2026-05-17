import { Injectable } from '@nestjs/common';
import { OTP_PURPOSE } from '../models/enums/otp-purpose.enum.js';
import { PrismaService } from '../../../shared/prisma/prisma.service.js';
import {
  type ActiveOtpRecord,
  type OtpVerificationRepositoryPort,
} from '../interfaces/otp-verification-repository.interface.js';

@Injectable()
export class OtpVerificationRepository implements OtpVerificationRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    phone: string,
    codeHash: string,
    expiresAt: Date,
    purpose: OTP_PURPOSE,
  ): Promise<{ id: string }> {
    const row = await this.prisma.otpVerification.create({
      data: {
        phone,
        codeHash,
        expiresAt,
        purpose,
      },
    });
    return { id: row.id };
  }

  async findLatestActive(
    phone: string,
    purpose: OTP_PURPOSE,
  ): Promise<ActiveOtpRecord | null> {
    const row = await this.prisma.otpVerification.findFirst({
      where: {
        phone,
        purpose,
        consumedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });
    if (!row) {
      return null;
    }
    return {
      id: row.id,
      codeHash: row.codeHash,
      expiresAt: row.expiresAt,
      failedAttempts: row.failedAttempts,
    };
  }

  async consume(id: string): Promise<void> {
    await this.prisma.otpVerification.update({
      where: { id },
      data: { consumedAt: new Date() },
    });
  }

  async incrementFailedAttempts(id: string): Promise<void> {
    await this.prisma.otpVerification.update({
      where: { id },
      data: { failedAttempts: { increment: 1 } },
    });
  }
}
