import type { CartItem } from '../types';

const CART_KEY = 'miladzar_cart';

export function loadCart(userId?: string): CartItem[] {
  const key = userId ? `${CART_KEY}_${userId}` : CART_KEY;
  const raw = localStorage.getItem(key);
  return raw ? (JSON.parse(raw) as CartItem[]) : [];
}

export function saveCart(items: CartItem[], userId?: string): void {
  const key = userId ? `${CART_KEY}_${userId}` : CART_KEY;
  localStorage.setItem(key, JSON.stringify(items));
}
