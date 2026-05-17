import { api } from '../lib/api';
import type { ApiResponse, ProductSummary } from '../types';

export async function listProducts(params?: {
  limit?: number;
  offset?: number;
  search?: string;
}): Promise<{ items: ProductSummary[]; total: number }> {
  const q = new URLSearchParams();
  if (params?.limit) q.set('limit', String(params.limit));
  if (params?.offset) q.set('offset', String(params.offset));
  if (params?.search) q.set('search', params.search);

  const res = await api<ApiResponse<ProductSummary[]>>(
    `/v1/client/products?${q}`,
  );
  return {
    items: res.data ?? [],
    total: res.meta?.pagination?.total_items ?? res.data?.length ?? 0,
  };
}

export async function getProductBySlug(slug: string): Promise<Record<string, unknown> | null> {
  try {
    const res = await api<ApiResponse<Record<string, unknown>>>(
      `/v1/client/products/${slug}`,
    );
    return res.data;
  } catch {
    return null;
  }
}
