import type { Order, OrderStatus } from '../types';
import { ORDER_MOCK_SEEDS } from '../mocks/orders.mock';

const ORDERS_KEY = 'miladzar_orders';

export function getOrders(userId?: string): Order[] {
  const key = userId ? `${ORDERS_KEY}_${userId}` : ORDERS_KEY;
  const raw = localStorage.getItem(key);
  if (raw) return JSON.parse(raw) as Order[];
  localStorage.setItem(key, JSON.stringify(ORDER_MOCK_SEEDS));
  return ORDER_MOCK_SEEDS;
}

export function getOrderById(id: string, userId?: string): Order | undefined {
  return getOrders(userId).find((o) => o.id === id);
}

export function getOrderStats(userId?: string) {
  const orders = getOrders(userId);
  return {
    total: orders.length,
    pending: orders.filter((o) => o.status === 'PENDING').length,
    processing: orders.filter((o) => o.status === 'PROCESSING').length,
    delivered: orders.filter((o) => o.status === 'DELIVERED').length,
    totalSpent: orders
      .filter((o) => o.status !== 'CANCELLED')
      .reduce((s, o) => s + o.totalAmount, 0),
  };
}

export function updateOrderStatus(
  id: string,
  status: OrderStatus,
  userId?: string,
): void {
  const orders = getOrders(userId).map((o) =>
    o.id === id ? { ...o, status } : o,
  );
  const key = userId ? `${ORDERS_KEY}_${userId}` : ORDERS_KEY;
  localStorage.setItem(key, JSON.stringify(orders));
}
