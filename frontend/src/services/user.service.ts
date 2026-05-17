import { api } from '../lib/api';
import type { ApiResponse, UserProfile } from '../types';

export async function getProfile(userId: string): Promise<UserProfile> {
  const res = await api<ApiResponse<UserProfile>>(`/v1/client/users/${userId}/profile`);
  return res.data;
}

export async function updateProfile(
  userId: string,
  data: Partial<UserProfile>,
): Promise<UserProfile> {
  const res = await api<ApiResponse<UserProfile>>(`/v1/client/users/${userId}/profile`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
  return res.data;
}

export async function updatePassword(
  userId: string,
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  await api(`/v1/client/users/${userId}/password`, {
    method: 'PATCH',
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

export async function submitKyc(
  userId: string,
  nationalId: string,
): Promise<UserProfile> {
  const res = await api<ApiResponse<UserProfile>>(`/v1/client/users/${userId}/kyc`, {
    method: 'POST',
    body: JSON.stringify({ nationalId }),
  });
  return res.data;
}
