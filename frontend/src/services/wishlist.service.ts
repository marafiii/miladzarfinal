import type { ProductSummary } from '../types';

const WISHLIST_KEY = 'miladzar_wishlist';

export function loadWishlist(userId?: string): ProductSummary[] {
  const key = userId ? `${WISHLIST_KEY}_${userId}` : WISHLIST_KEY;
  const raw = localStorage.getItem(key);
  return raw ? (JSON.parse(raw) as ProductSummary[]) : [];
}

export function saveWishlist(items: ProductSummary[], userId?: string): void {
  const key = userId ? `${WISHLIST_KEY}_${userId}` : WISHLIST_KEY;
  localStorage.setItem(key, JSON.stringify(items));
}

export function toggleWishlist(
  product: ProductSummary,
  userId?: string,
): ProductSummary[] {
  const list = loadWishlist(userId);
  const exists = list.some((p) => p.id === product.id);
  const next = exists
    ? list.filter((p) => p.id !== product.id)
    : [...list, product];
  saveWishlist(next, userId);
  return next;
}

export function isInWishlist(productId: string, userId?: string): boolean {
  return loadWishlist(userId).some((p) => p.id === productId);
}
