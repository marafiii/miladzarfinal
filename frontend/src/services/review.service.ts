import { api } from '../lib/api';
import type { ApiResponse, Question, Review } from '../types';

export async function getProductReviews(
  productIdOrSlug: string,
  limit = 20,
  offset = 0,
): Promise<Review[]> {
  try {
    const res = await api<{ data: Review[] }>(
      `/v1/client/products/${productIdOrSlug}/reviews?limit=${limit}&offset=${offset}`,
    );
    return res.data ?? [];
  } catch {
    return [];
  }
}

export async function createReview(
  productId: string,
  data: { authorName: string; body: string; rating: number; title?: string },
): Promise<Review> {
  const res = await api<ApiResponse<Review>>(
    `/v1/client/products/${productId}/reviews`,
    { method: 'POST', body: JSON.stringify(data) },
  );
  return res.data;
}

export async function getProductQuestions(productId: string): Promise<Question[]> {
  try {
    const res = await api<ApiResponse<Question[]>>(
      `/v1/client/products/${productId}/questions`,
    );
    return res.data ?? [];
  } catch {
    return [];
  }
}

export async function createQuestion(
  productId: string,
  data: { authorName: string; question: string },
): Promise<Question> {
  const res = await api<ApiResponse<Question>>(
    `/v1/client/products/${productId}/questions`,
    { method: 'POST', body: JSON.stringify(data) },
  );
  return res.data;
}
