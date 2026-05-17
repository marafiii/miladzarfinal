/**
 * دادهٔ نمونه فقط برای بخش‌هایی که هنوز API ندارند (آنالیتیکس فروش، سفارشات ادمین).
 * کاربران از API واقعی (`admin-users.service`) خوانده می‌شوند.
 */
import { ORDER_MOCK_SEEDS } from '../../mocks/orders.mock';

export interface AdminOrder {
  id: string;
  orderNumber: string;
  userId: string;
  userName: string;
  status: string;
  totalAmount: number;
  createdAt: string;
}

const ORDERS_KEY = 'admin_mock_orders';

function loadOrders(): typeof ORDER_MOCK_SEEDS {
  const raw = localStorage.getItem(ORDERS_KEY);
  if (raw) return JSON.parse(raw) as typeof ORDER_MOCK_SEEDS;
  localStorage.setItem(ORDERS_KEY, JSON.stringify(ORDER_MOCK_SEEDS));
  return ORDER_MOCK_SEEDS;
}

export function getAdminOrders(): AdminOrder[] {
  return loadOrders().map((o, i) => ({
    id: o.id,
    orderNumber: o.orderNumber,
    userId: `user_${i + 1}`,
    userName: 'کاربر نمونه',
    status: o.status,
    totalAmount: o.totalAmount,
    createdAt: o.createdAt,
  }));
}

export interface DashboardVipStats {
  total: number;
  revenue: number;
}

export function getDashboardAnalytics(vipStats: DashboardVipStats = { total: 0, revenue: 0 }) {
  const orders = getAdminOrders();
  const daily = [
    { day: 'شنبه', sales: 18_000_000, orders: 3 },
    { day: 'یکشنبه', sales: 24_500_000, orders: 5 },
    { day: 'دوشنبه', sales: 12_000_000, orders: 2 },
    { day: 'سه‌شنبه', sales: 31_000_000, orders: 7 },
    { day: 'چهارشنبه', sales: 28_000_000, orders: 6 },
    { day: 'پنجشنبه', sales: 45_000_000, orders: 9 },
    { day: 'جمعه', sales: 38_000_000, orders: 8 },
  ];
  const byCategory = [
    { name: 'انگشتر', value: 42 },
    { name: 'گردنبند', value: 28 },
    { name: 'گوشواره', value: 18 },
    { name: 'دستبند', value: 12 },
  ];
  return { daily, byCategory, vipStats, orders };
}
