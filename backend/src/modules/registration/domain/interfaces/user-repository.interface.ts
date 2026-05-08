import type { UserEntity } from '../models/entities/user.entity.js';

export const USER_REPOSITORY = Symbol('USER_REPOSITORY');

export interface CreateUserInput {
  username?: string | null;
  passwordHash?: string | null;
  phone?: string | null;
  phoneVerifiedAt?: Date | null;
}

export interface UserRepositoryPort {
  findByUsername(username: string): Promise<UserEntity | null>;
  findByPhone(phone: string): Promise<UserEntity | null>;
  create(input: CreateUserInput): Promise<UserEntity>;
}
