import type { UserEntity } from '../models/entities/user.entity.js';

export const USER_REPOSITORY = Symbol('USER_REPOSITORY');

export interface CreateUserInput {
  username?: string | null;
  passwordHash?: string | null;
  phone?: string | null;
  phoneVerifiedAt?: Date | null;
}

export interface UserRepositoryPort {
  findById(id: string): Promise<UserEntity | null>;
  findByUsername(username: string): Promise<UserEntity | null>;
  findByPhone(phone: string): Promise<UserEntity | null>;
  getPasswordHash(userId: string): Promise<string | null>;
  create(input: CreateUserInput): Promise<UserEntity>;
  /** OTP مصرف و کاربر ایجاد می‌شود در یک transaction اتمیک */
  createWithConsumedOtp(input: CreateUserInput, otpId: string): Promise<UserEntity>;
}
