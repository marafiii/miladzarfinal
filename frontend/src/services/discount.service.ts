import { api } from '../lib/api';
import type { ApiResponse, DiscountUse, DiscountValidation } from '../types';

const USES_KEY = 'miladzar_discount_uses';

export async function validateDiscount(
  code: string,
  userId: string,
): Promise<DiscountValidation> {
  const res = await api<ApiResponse<DiscountValidation>>(
    `/v1/client/discount-codes/validate?code=${encodeURIComponent(code)}&userId=${userId}`,
  );
  return res.data;
}

export async function applyDiscount(
  code: string,
  userId: string,
): Promise<DiscountValidation> {
  const res = await api<ApiResponse<DiscountValidation>>(
    '/v1/client/discount-codes/apply',
    { method: 'POST', body: JSON.stringify({ code, userId }) },
  );
  const uses = loadUses(userId);
  uses.unshift({
    id: crypto.randomUUID(),
    code: res.data.code,
    value: res.data.value,
    type: res.data.type,
    usedAt: new Date().toISOString(),
  });
  saveUses(userId, uses);
  return res.data;
}

export function getDiscountUses(userId: string): DiscountUse[] {
  return loadUses(userId);
}

function loadUses(userId: string): DiscountUse[] {
  const raw = localStorage.getItem(`${USES_KEY}_${userId}`);
  return raw ? (JSON.parse(raw) as DiscountUse[]) : [];
}

function saveUses(userId: string, uses: DiscountUse[]): void {
  localStorage.setItem(`${USES_KEY}_${userId}`, JSON.stringify(uses));
}

/** کدهای نمونه فعال برای نمایش در UI */
export const SAMPLE_ACTIVE_CODES = [
  { code: 'GOLD10', value: 10, description: '۱۰٪ تخفیف عمومی' },
  { code: 'VIP15', value: 15, description: '۱۵٪ تخفیف اعضای VIP' },
];
