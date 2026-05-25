import { api } from '../lib/api';
import type { ApiResponse, GoldPriceCurrent, GoldPriceHistoryPoint } from '../types';

export async function getCurrentGoldPrice(): Promise<GoldPriceCurrent | null> {
  try {
    const res = await api<ApiResponse<GoldPriceCurrent>>('/v1/client/gold-price');
    return res.data;
  } catch {
    return null;
  }
}

/** تاریخچه — از internal در dev یا داده شبیه‌سازی */
export async function getGoldPriceHistory(limit = 48): Promise<GoldPriceHistoryPoint[]> {
  try {
    const res = await api<ApiResponse<GoldPriceHistoryPoint[]>>(
      `/v1/internal/gold-price/history/${limit}`,
    );
    return res.data.reverse();
  } catch {
    const current = await getCurrentGoldPrice();
    if (!current) return [];
    const base = current.pricePerGram24k;
    const now = Date.now();
    return Array.from({ length: Math.min(limit, 24) }, (_, i) => {
      const variance = 1 + (Math.sin(i * 0.5) * 0.02);
      return {
        id: `mock_${i}`,
        pricePerGram24k: Math.round(base * variance),
        pricePerGram18k: Math.round(current.pricePerGram18k * variance),
        source: current.source,
        createdAt: new Date(now - (23 - i) * 5 * 60 * 1000).toISOString(),
      };
    });
  }
}

export interface GoldCalcResult {
  goldWeight:   number;
  karat:        number;
  goldCost:     number;
  wageCost:     number;
  totalCost:    number;
  finalPrice:   number;
  currency:     string;
  basedOnPrice: {
    pricePerGram: number;
    source:       string;
    updatedAt:    string;
  };
}

export async function calculateGoldPrice(body: {
  goldWeight:          number;
  karat:               number;
  wagePercent:         number;
  profitMarginPercent: number;
}): Promise<GoldCalcResult> {
  const res = await api<ApiResponse<GoldCalcResult>>(
    '/v1/client/gold-price/calculate',
    { method: 'POST', body: JSON.stringify(body) },
  );
  return res.data;
}
