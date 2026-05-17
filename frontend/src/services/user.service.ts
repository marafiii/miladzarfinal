import type { UserProfile } from '../types';

const PROFILE_KEY = 'miladzar_profile';

/** پروفایل — تا زمان API اختصاصی، از localStorage + داده پیش‌فرض */
function defaultProfile(userId: string): UserProfile {
  return {
    id: `profile_${userId}`,
    userId,
    firstName: 'کاربر',
    lastName: 'میلادزار',
    phone: '09121234567',
    email: null,
    nationalId: null,
    phoneVerified: true,
    emailVerified: false,
    kycStatus: 'NOT_SUBMITTED',
    documentStatus: 'NOT_SUBMITTED',
    accountStatus: 'ACTIVE',
    walletBalance: 2_500_000,
    totalPurchaseAmount: 45_000_000,
    loyaltyPoints: 1250,
    vipLevel: 'GOLD',
    city: 'تهران',
    country: 'ایران',
  };
}

export async function getProfile(userId: string): Promise<UserProfile> {
  const key = `${PROFILE_KEY}_${userId}`;
  const raw = localStorage.getItem(key);
  if (raw) return JSON.parse(raw) as UserProfile;
  const profile = defaultProfile(userId);
  localStorage.setItem(key, JSON.stringify(profile));
  return profile;
}

export async function updateProfile(
  userId: string,
  data: Partial<UserProfile>,
): Promise<UserProfile> {
  const current = await getProfile(userId);
  const updated = { ...current, ...data };
  localStorage.setItem(`${PROFILE_KEY}_${userId}`, JSON.stringify(updated));
  return updated;
}

export async function updatePassword(
  _userId: string,
  _currentPassword: string,
  _newPassword: string,
): Promise<void> {
  // TODO: اتصال به API users
  await new Promise((r) => setTimeout(r, 500));
}

export async function submitKyc(
  userId: string,
  nationalId: string,
): Promise<UserProfile> {
  return updateProfile(userId, {
    nationalId,
    kycStatus: 'PENDING',
    documentStatus: 'PENDING',
  });
}
