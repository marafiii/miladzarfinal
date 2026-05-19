import { api } from '../lib/api';
import { formatPrice } from '../lib/format';
import type {
  ApiResponse,
  DiscountApplyApi,
  DiscountUse,
  DiscountValidation,
  DiscountValidationApi,
} from '../types';

/** بک‌اند از PERCENTAGE استفاده می‌کند */
export function isPercentageDiscount(type: string): boolean {
  return type === 'PERCENTAGE' || type === 'PERCENT';
}

export function calculateDiscountAmount(
  subtotal: number,
  value: number,
  type: string,
): number {
  if (subtotal <= 0) return 0;
  if (isPercentageDiscount(type)) {
    return Math.round(subtotal * (value / 100));
  }
  return Math.min(subtotal, value);
}

export function formatDiscountLabel(value: number, type: string): string {
  return isPercentageDiscount(type) ? `${value}٪` : formatPrice(value);
}

function mapValidation(data: DiscountValidationApi): DiscountValidation {
  return {
    valid: data.isValid,
    code: data.code ?? '',
    value: data.discountValue ?? 0,
    type: data.discountType ?? 'PERCENTAGE',
    message: data.reason ?? undefined,
  };
}

function mapApply(data: DiscountApplyApi): DiscountValidation {
  return {
    valid: true,
    code: data.code,
    value: data.discountValue,
    type: data.discountType,
  };
}

export async function validateDiscount(
  code: string,
  userId: string,
): Promise<DiscountValidation> {
  const res = await api<ApiResponse<DiscountValidationApi>>(
    `/v1/client/discount-codes/validate?code=${encodeURIComponent(code)}&userId=${userId}`,
  );
  return mapValidation(res.data);
}

export async function applyDiscount(
  code: string,
  userId: string,
): Promise<DiscountValidation> {
  const res = await api<ApiResponse<DiscountApplyApi>>(
    '/v1/client/discount-codes/apply',
    { method: 'POST', body: JSON.stringify({ code, userId }) },
  );
  return mapApply(res.data);
}

export async function getDiscountUses(userId: string): Promise<DiscountUse[]> {
  try {
    const res = await api<ApiResponse<DiscountUse[]>>(
      `/v1/client/discount-codes/uses?userId=${encodeURIComponent(userId)}`,
    );
    return res.data ?? [];
  } catch {
    return [];
  }
}
