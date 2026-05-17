import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { useLocation } from 'react-router-dom';

const TITLES: Record<string, string> = {
  '/': 'داشبورد',
  '/profile': 'پروفایل',
  '/kyc': 'احراز هویت',
  '/security': 'امنیت حساب',
  '/orders': 'سفارش‌ها',
  '/products': 'محصولات',
  '/wishlist': 'علاقه‌مندی‌ها',
  '/cart': 'سبد خرید',
  '/reviews': 'نقد و پرسش',
  '/discounts': 'کدهای تخفیف',
};

export function DashboardLayout() {
  const { pathname } = useLocation();
  const title =
    TITLES[pathname] ??
    (pathname.startsWith('/orders/') ? 'جزئیات سفارش' : 'پنل کاربری');

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col">
        <Header title={title} />
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
