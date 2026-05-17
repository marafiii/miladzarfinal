import { api } from '../lib/api';
import type { ApiResponse, User } from '../types';

interface AuthUserResponse {
  id: string;
  username?: string | null;
  phone?: string | null;
}

export async function loginWithCredentials(
  phone: string,
  password: string,
): Promise<User> {
  const res = await api<ApiResponse<AuthUserResponse>>('/v1/client/auth/credentials', {
    method: 'POST',
    body: JSON.stringify({ phone, password }),
  });
  return { id: res.data.id, username: res.data.username, phone: res.data.phone ?? phone };
}

export async function sendOtp(phone: string): Promise<void> {
  await api('/v1/client/auth/otp/send', {
    method: 'POST',
    body: JSON.stringify({ phone }),
  });
}

export async function verifyOtp(phone: string, code: string): Promise<User> {
  const res = await api<ApiResponse<AuthUserResponse>>('/v1/client/auth/otp/verify', {
    method: 'POST',
    body: JSON.stringify({ phone, code }),
  });
  return { id: res.data.id, phone: res.data.phone ?? phone };
}
