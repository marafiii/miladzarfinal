import { adminGet, adminPatch } from './admin-api';

export interface AdminUserRow {
  id: string;
  userId: string;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  userPhone: string | null;
  username: string | null;
  vipLevel: string;
  kycStatus: string;
  documentStatus: string;
  accountStatus: string;
  walletBalance: number;
  totalPurchaseAmount: number;
  orderCount: number;
}

export async function listAdminUsers(params?: {
  limit?: number;
  offset?: number;
  vip?: boolean;
  active?: boolean;
}): Promise<{ items: AdminUserRow[]; total: number }> {
  const q = new URLSearchParams();
  q.set('limit', String(params?.limit ?? 50));
  q.set('offset', String(params?.offset ?? 0));
  if (params?.vip) q.set('vip', 'true');
  if (params?.active) q.set('active', 'true');
  return adminGet<{ items: AdminUserRow[]; total: number }>(
    `/v1/internal/users?${q}`,
  );
}

export async function updateAdminUser(
  userId: string,
  data: {
    accountStatus?: string;
    vipLevel?: string;
    kycStatus?: string;
  },
): Promise<AdminUserRow> {
  return adminPatch<AdminUserRow>(`/v1/internal/users/${userId}`, data);
}
