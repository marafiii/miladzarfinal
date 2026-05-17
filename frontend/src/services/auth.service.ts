import { api } from '../lib/api';
import type { ApiResponse, User } from '../types';

interface AuthUserResponse {
  id: string;
  username?: string | null;
  phone?: string | null;
}

function mapUser(data: AuthUserResponse, fallbackPhone?: string): User {
  return {
    id: data.id,
    username: data.username,
    phone: data.phone ?? fallbackPhone ?? null,
  };
}

/** ورود با موبایل و رمز */
export async function loginWithCredentials(
  phone: string,
  password: string,
): Promise<User> {
  const res = await api<ApiResponse<AuthUserResponse>>('/v1/client/auth/login/password', {
    method: 'POST',
    body: JSON.stringify({ phone, password }),
  });
  return mapUser(res.data, phone);
}

/** ارسال OTP ورود */
export async function sendOtp(phone: string): Promise<void> {
  await api('/v1/client/auth/login/otp/send', {
    method: 'POST',
    body: JSON.stringify({ phone }),
  });
}

/** تأیید OTP ورود */
export async function verifyOtp(phone: string, code: string): Promise<User> {
  const res = await api<ApiResponse<AuthUserResponse>>('/v1/client/auth/login/otp/verify', {
    method: 'POST',
    body: JSON.stringify({ phone, code }),
  });
  return mapUser(res.data, phone);
}

/** ثبت‌نام با نام کاربری (موبایل به‌عنوان username) */
export async function registerWithCredentials(
  username: string,
  password: string,
): Promise<User> {
  const res = await api<ApiResponse<{ userId: string; username?: string | null; phone?: string | null }>>(
    '/v1/client/auth/credentials',
    {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    },
  );
  return {
    id: res.data.userId,
    username: res.data.username ?? username,
    phone: res.data.phone ?? null,
  };
}

export async function sendRegistrationOtp(phone: string): Promise<void> {
  await api('/v1/client/auth/otp/send', {
    method: 'POST',
    body: JSON.stringify({ phone }),
  });
}

export async function verifyRegistrationOtp(phone: string, code: string): Promise<User> {
  const res = await api<ApiResponse<{ userId: string; phone?: string | null; username?: string | null }>>(
    '/v1/client/auth/otp/verify',
    {
      method: 'POST',
      body: JSON.stringify({ phone, code }),
    },
  );
  return {
    id: res.data.userId,
    phone: res.data.phone ?? phone,
    username: res.data.username,
  };
}
