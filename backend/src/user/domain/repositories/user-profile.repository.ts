import { Injectable } from '@nestjs/common';
import { Prisma, VIP_LEVEL } from '@prisma/client';
import { PrismaService } from '../../../shared/prisma/prisma.service.js';
import type {
  AdminUserListItem,
  UserProfileRecord,
  UserProfileRepositoryPort,
} from '../interfaces/user-profile-repository.interface.js';

@Injectable()
export class UserProfileRepository implements UserProfileRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async getOrCreateForUser(userId: string, phone?: string | null): Promise<UserProfileRecord> {
    const existing = await this.prisma.userProfile.findUnique({ where: { userId } });
    if (existing) return this.map(existing);

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    const row = await this.prisma.userProfile.create({
      data: {
        userId,
        phone: phone ?? user?.phone ?? null,
        phoneVerified: !!user?.phoneVerifiedAt,
      },
    });
    return this.map(row);
  }

  async findByUserId(userId: string): Promise<UserProfileRecord | null> {
    const row = await this.prisma.userProfile.findUnique({ where: { userId } });
    return row ? this.map(row) : null;
  }

  async update(userId: string, data: Record<string, unknown>): Promise<UserProfileRecord> {
    await this.getOrCreateForUser(userId);
    const row = await this.prisma.userProfile.update({
      where: { userId },
      data: this.toPrismaData(data),
    });
    return this.map(row);
  }

  async getUserPasswordHash(userId: string): Promise<string | null> {
    const row = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { passwordHash: true },
    });
    return row?.passwordHash ?? null;
  }

  async userExists(userId: string): Promise<boolean> {
    const count = await this.prisma.user.count({ where: { id: userId } });
    return count > 0;
  }

  async updatePassword(userId: string, newPasswordHash: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash: newPasswordHash },
    });
  }

  async listForAdmin(opts: {
    limit: number;
    offset: number;
    vipOnly?: boolean;
    activeOnly?: boolean;
  }): Promise<{ items: AdminUserListItem[]; total: number }> {
    const where: Prisma.UserProfileWhereInput = {
      deletedAt: null,
      ...(opts.vipOnly
        ? {
            vipLevel: {
              in: [VIP_LEVEL.SILVER, VIP_LEVEL.GOLD, VIP_LEVEL.PLATINUM],
            },
          }
        : {}),
      ...(opts.activeOnly ? { totalPurchaseAmount: { gt: 0 } } : {}),
    };

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.userProfile.findMany({
        where,
        include: { user: true },
        orderBy: { createdAt: 'desc' },
        take: opts.limit,
        skip: opts.offset,
      }),
      this.prisma.userProfile.count({ where }),
    ]);

    return {
      items: rows.map((row) => ({
        ...this.map(row),
        username: row.user.username,
        userPhone: row.user.phone,
        orderCount: 0,
      })),
      total,
    };
  }

  async updateAdmin(
    userId: string,
    data: Record<string, unknown>,
  ): Promise<UserProfileRecord> {
    await this.getOrCreateForUser(userId);
    const row = await this.prisma.userProfile.update({
      where: { userId },
      data: this.toPrismaData(data),
    });
    return this.map(row);
  }

  private toPrismaData(data: Record<string, unknown>) {
    const allowed = [
      'firstName', 'lastName', 'phone', 'email', 'nationalId', 'city',
      'country', 'state', 'fullAddress', 'postalCode', 'gender', 'avatarUrl',
      'kycStatus', 'documentStatus', 'accountStatus', 'vipLevel',
    ] as const;
    const out: Record<string, unknown> = {};
    for (const key of allowed) {
      if (data[key] !== undefined) out[key] = data[key];
    }
    if (data.walletBalance !== undefined) {
      out.walletBalance = Number(data.walletBalance);
    }
    return out;
  }

  private map(row: {
    id: string;
    userId: string;
    firstName: string | null;
    lastName: string | null;
    phone: string | null;
    email: string | null;
    nationalId: string | null;
    dateOfBirth: Date | null;
    gender: string | null;
    avatarUrl: string | null;
    country: string | null;
    state: string | null;
    city: string | null;
    fullAddress: string | null;
    postalCode: string | null;
    phoneVerified: boolean;
    emailVerified: boolean;
    kycStatus: string;
    documentStatus: string;
    accountStatus: string;
    walletBalance: { toNumber?: () => number } | number;
    totalPurchaseAmount: { toNumber?: () => number } | number;
    loyaltyPoints: number;
    vipLevel: string;
    preferredGoldColor: string | null;
    preferredGoldStyle: string | null;
  }): UserProfileRecord {
    return {
      id: row.id,
      userId: row.userId,
      firstName: row.firstName,
      lastName: row.lastName,
      phone: row.phone,
      email: row.email,
      nationalId: row.nationalId,
      dateOfBirth: row.dateOfBirth?.toISOString() ?? null,
      gender: row.gender,
      avatarUrl: row.avatarUrl,
      country: row.country,
      state: row.state,
      city: row.city,
      fullAddress: row.fullAddress,
      postalCode: row.postalCode,
      phoneVerified: row.phoneVerified,
      emailVerified: row.emailVerified,
      kycStatus: row.kycStatus,
      documentStatus: row.documentStatus,
      accountStatus: row.accountStatus,
      walletBalance:
        typeof row.walletBalance === 'number'
          ? row.walletBalance
          : Number(row.walletBalance),
      totalPurchaseAmount:
        typeof row.totalPurchaseAmount === 'number'
          ? row.totalPurchaseAmount
          : Number(row.totalPurchaseAmount),
      loyaltyPoints: row.loyaltyPoints,
      vipLevel: row.vipLevel,
      preferredGoldColor: row.preferredGoldColor,
      preferredGoldStyle: row.preferredGoldStyle,
    };
  }
}
