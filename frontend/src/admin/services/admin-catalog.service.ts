import { api } from '../../lib/api';
import type { ApiResponse, ProductSummary } from '../../types';
import { adminGet } from './admin-api';

interface CategoryNode {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
  children?: CategoryNode[];
}

export async function listAdminProducts(limit = 50): Promise<ProductSummary[]> {
  const res = await api<ApiResponse<ProductSummary[]>>(
    `/v1/client/products?limit=${limit}`,
  );
  return res.data ?? [];
}

export async function listAdminCategoryTree(): Promise<CategoryNode[]> {
  return adminGet<CategoryNode[]>('/v1/client/category?all=true');
}

export async function listLowStockProducts(threshold = 5): Promise<{ name: string; stock: number }[]> {
  const products = await listAdminProducts(100);
  return products
    .filter((p) => (p.stockQuantity ?? 0) < threshold)
    .map((p) => ({ name: p.name, stock: p.stockQuantity ?? 0 }));
}
