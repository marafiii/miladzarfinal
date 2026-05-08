import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/services/prisma.service.js';
import {
  type CreateUserInput,
  type UserRepositoryPort,
} from '../interfaces/user-repository.interface.js';
import { UserEntity } from '../models/entities/user.entity.js';

@Injectable()
export class UserRepository implements UserRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async findByUsername(username: string): Promise<UserEntity | null> {
    const row = await this.prisma.user.findUnique({
      where: { username },
    });
    return row ? this.map(row) : null;
  }

  async findByPhone(phone: string): Promise<UserEntity | null> {
    const row = await this.prisma.user.findUnique({
      where: { phone },
    });
    return row ? this.map(row) : null;
  }

  async create(input: CreateUserInput): Promise<UserEntity> {
    const row = await this.prisma.user.create({
      data: {
        ...(input.username != null ? { username: input.username } : {}),
        ...(input.passwordHash != null
          ? { passwordHash: input.passwordHash }
          : {}),
        ...(input.phone != null ? { phone: input.phone } : {}),
        ...(input.phoneVerifiedAt != null
          ? { phoneVerifiedAt: input.phoneVerifiedAt }
          : {}),
      },
    });
    return this.map(row);
  }

  private map(row: {
    id: string;
    username: string | null;
    phone: string | null;
    phoneVerifiedAt: Date | null;
  }): UserEntity {
    return new UserEntity(row.id, row.username, row.phone, row.phoneVerifiedAt);
  }
}
