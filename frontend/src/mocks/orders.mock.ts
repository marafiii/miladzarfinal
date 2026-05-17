import type { Order } from '../types';

/** منبع واحد دادهٔ نمونهٔ سفارش (تا API سفارش اضافه شود) */
export const ORDER_MOCK_SEEDS: Order[] = [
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
    items: [
      { productId: 'p4', name: 'گردنبند طلا', quantity: 1, unitPrice: 6_800_000 },
    ],
  },
];
