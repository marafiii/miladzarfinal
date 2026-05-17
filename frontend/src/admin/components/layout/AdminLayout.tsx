import { Outlet, useLocation } from 'react-router-dom';
import { AdminSidebar } from './AdminSidebar';

const TITLES: Record<string, string> = {
  '/admin': 'داشبورد',
  '/admin/users': 'مدیریت کاربران',
  '/admin/products': 'محصولات',
  '/admin/attributes': 'ویژگی‌های داینامیک',
  '/admin/categories': 'دسته‌بندی‌ها',
  '/admin/collections': 'کالکشن‌ها',
  '/admin/brands': 'برندها',
  '/admin/orders': 'سفارش‌ها',
  '/admin/discounts': 'کدهای تخفیف',
  '/admin/reviews': 'نقد و پرسش',
  '/admin/gold': 'قیمت طلا',
  '/admin/seo': 'سئو',
  '/admin/roles': 'سطح دسترسی',
};

export function AdminLayout() {
  const { pathname } = useLocation();
  const title = TITLES[pathname] ?? 'پنل مدیریت';

  return (
    <div className="flex min-h-screen bg-slate-100">
      <AdminSidebar />
      <div className="flex flex-1 flex-col">
        <header className="border-b border-slate-200 bg-white px-6 py-4">
          <h1 className="text-lg font-bold text-slate-800">{title}</h1>
        </header>
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
