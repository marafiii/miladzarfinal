import type { Order, OrderStatus } from '../types';

const ORDERS_KEY = 'miladzar_orders';

const MOCK_ORDERS: Order[] = [
  {
    id: 'ord_1',
    orderNumber: 'MZ-1404-00124',
    status: 'DELIVERED',
    totalAmount: 12_500_000,
    discountAmount: 1_250_000,
    itemCount: 2,
    createdAt: new Date(Date.now() - 7 * 86400000).toISOString(),
    items: [
      { productId: 'p1', name: 'انگشتر طلای ۱۸ عیار', quantity: 1, unitPrice: 8_000_000 },
      { productId: 'p2', name: 'گوشواره الماس', quantity: 1, unitPrice: 5_750_000 },
    ],
  },
  {
    id: 'ord_2',
    orderNumber: 'MZ-1404-00189',
    status: 'PROCESSING',
    totalAmount: 24_000_000,
    discountAmount: 0,
    itemCount: 1,
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    items: [
      { productId: 'p3', name: 'دستبند طلای ۲۱ عیار', quantity: 1, unitPrice: 24_000_000 },
    ],
  },
  {
    id: 'ord_3',
    orderNumber: 'MZ-1404-00201',
    status: 'PENDING',
    totalAmount: 6_800_000,
    discountAmount: 680_000,
    itemCount: 1,
    createdAt: new Date().toISOString(),
  },
];

export function getOrders(userId?: string): Order[] {
  const key = userId ? `${ORDERS_KEY}_${userId}` : ORDERS_KEY;
  const raw = localStorage.getItem(key);
  if (raw) return JSON.parse(raw) as Order[];
  localStorage.setItem(key, JSON.stringify(MOCK_ORDERS));
  return MOCK_ORDERS;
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
