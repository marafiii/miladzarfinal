import { api } from '../lib/api';
import type { ApiResponse, ProductSummary } from '../types';

interface ListResponse {
  data: ProductSummary[];
  meta: ApiResponse<unknown>['meta'];
}

export async function listProducts(params?: {
  limit?: number;
  offset?: number;
  search?: string;
}): Promise<{ items: ProductSummary[]; total: number }> {
  const q = new URLSearchParams();
  if (params?.limit) q.set('limit', String(params.limit));
  if (params?.offset) q.set('offset', String(params.offset));
  if (params?.search) q.set('search', params.search);

  const res = await fetch(
    `${import.meta.env.VITE_API_URL ?? '/api'}/v1/client/products?${q}`,
  );
  const json = (await res.json()) as ListResponse;
  return {
    items: json.data ?? [],
    total: json.meta?.pagination?.total_items ?? json.data?.length ?? 0,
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
