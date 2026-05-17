/** داده‌های mock تا API اختصاصی ادمین (users, orders, analytics) اضافه شود */

export interface AdminManagedUser {
  id: string;
  phone: string;
  email?: string;
  firstName: string;
  lastName: string;
  vipLevel: string;
  kycStatus: string;
  accountStatus: string;
  walletBalance: number;
  totalPurchaseAmount: number;
  loyaltyPoints: number;
  orderCount: number;
  isBlocked: boolean;
}

export interface AdminOrder {
  id: string;
  orderNumber: string;
  userId: string;
  userName: string;
  status: string;
  totalAmount: number;
  createdAt: string;
}

const USERS_KEY = 'admin_mock_users';
const ORDERS_KEY = 'admin_mock_orders';

const seedUsers: AdminManagedUser[] = [
  {
    id: 'u1', phone: '09121234567', email: 'ali@test.com',
    firstName: 'علی', lastName: 'احمدی', vipLevel: 'GOLD',
    kycStatus: 'VERIFIED', accountStatus: 'ACTIVE',
    walletBalance: 2_500_000, totalPurchaseAmount: 45_000_000,
    loyaltyPoints: 1250, orderCount: 8, isBlocked: false,
  },
  {
    id: 'u2', phone: '09129876543', firstName: 'سارا', lastName: 'رضایی',
    vipLevel: 'PLATINUM', kycStatus: 'PENDING', accountStatus: 'ACTIVE',
    walletBalance: 5_000_000, totalPurchaseAmount: 120_000_000,
    loyaltyPoints: 3400, orderCount: 22, isBlocked: false,
  },
  {
    id: 'u3', phone: '09131112222', firstName: 'رضا', lastName: 'کریمی',
    vipLevel: 'BRONZE', kycStatus: 'NOT_SUBMITTED', accountStatus: 'ACTIVE',
    walletBalance: 0, totalPurchaseAmount: 2_000_000,
    loyaltyPoints: 80, orderCount: 1, isBlocked: false,
  },
];

const seedOrders: AdminOrder[] = [
  { id: 'o1', orderNumber: 'MZ-1404-00201', userId: 'u1', userName: 'علی احمدی', status: 'PENDING', totalAmount: 6_800_000, createdAt: new Date().toISOString() },
  { id: 'o2', orderNumber: 'MZ-1404-00189', userId: 'u2', userName: 'سارا رضایی', status: 'PROCESSING', totalAmount: 24_000_000, createdAt: new Date(Date.now() - 86400000).toISOString() },
  { id: 'o3', orderNumber: 'MZ-1404-00124', userId: 'u1', userName: 'علی احمدی', status: 'DELIVERED', totalAmount: 12_500_000, createdAt: new Date(Date.now() - 7 * 86400000).toISOString() },
];

function load<T>(key: string, seed: T): T {
  const raw = localStorage.getItem(key);
  if (raw) return JSON.parse(raw) as T;
  localStorage.setItem(key, JSON.stringify(seed));
  return seed;
}

export function getAdminUsers(): AdminManagedUser[] {
  return load(USERS_KEY, seedUsers);
}

export function saveAdminUsers(users: AdminManagedUser[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getAdminOrders(): AdminOrder[] {
  return load(ORDERS_KEY, seedOrders);
}

export function getDashboardAnalytics() {
  const orders = getAdminOrders();
  const users = getAdminUsers();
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
  const vipStats = {
    total: users.filter((u) => ['GOLD', 'PLATINUM', 'SILVER'].includes(u.vipLevel)).length,
    revenue: users.filter((u) => u.vipLevel === 'PLATINUM' || u.vipLevel === 'GOLD')
      .reduce((s, u) => s + u.totalPurchaseAmount, 0),
  };
  return { daily, byCategory, vipStats, orders, users };
}
