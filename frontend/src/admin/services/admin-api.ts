import { api, type ApiError } from '../../lib/api';
import type { ApiResponse } from '../../types';

export { ApiError };
export async function adminGet<T>(path: string): Promise<T> {
  const res = await api<ApiResponse<T>>(path);
  return res.data;
}

export async function adminPost<T>(path: string, body: unknown): Promise<T> {
  const res = await api<ApiResponse<T>>(path, {
    method: 'POST',
    body: JSON.stringify(body),
  });
  return res.data;
}

export async function adminPatch<T>(path: string, body: unknown): Promise<T> {
  const res = await api<ApiResponse<T>>(path, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
  return res.data;
}

export async function adminDelete<T>(path: string): Promise<T> {
  const res = await api<ApiResponse<T>>(path, { method: 'DELETE' });
  return res.data;
}
