export const USER_PROFILE_REPOSITORY = Symbol('USER_PROFILE_REPOSITORY');

export interface UserProfileRecord {
  id: string;
  userId: string;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  email: string | null;
  nationalId: string | null;
  dateOfBirth: string | null;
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
  walletBalance: number;
  totalPurchaseAmount: number;
  loyaltyPoints: number;
  vipLevel: string;
  preferredGoldColor: string | null;
  preferredGoldStyle: string | null;
}

export interface AdminUserListItem extends UserProfileRecord {
  username: string | null;
  userPhone: string | null;
  orderCount: number;
}

export interface UserProfileRepositoryPort {
  getOrCreateForUser(userId: string, phone?: string | null): Promise<UserProfileRecord>;
  findByUserId(userId: string): Promise<UserProfileRecord | null>;
  update(userId: string, data: Record<string, unknown>): Promise<UserProfileRecord>;
  getUserPasswordHash(userId: string): Promise<string | null>;
  userExists(userId: string): Promise<boolean>;
  updatePassword(userId: string, newPasswordHash: string): Promise<void>;
  listForAdmin(opts: {
    limit: number;
    offset: number;
    vipOnly?: boolean;
    activeOnly?: boolean;
  }): Promise<{ items: AdminUserListItem[]; total: number }>;
  updateAdmin(
    userId: string,
    data: Record<string, unknown>,
  ): Promise<UserProfileRecord>;
}
