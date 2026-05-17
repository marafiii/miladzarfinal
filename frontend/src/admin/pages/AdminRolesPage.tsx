import { AdminCard } from '../components/ui/AdminCard';
import { ROLE_LABELS, ROLE_PERMISSIONS, type AdminRole } from '../types/permissions';

const PERM_LABELS: Record<string, string> = {
  dashboard: 'داشبورد',
  users: 'کاربران',
  products: 'محصولات',
  attributes: 'ویژگی‌ها',
  categories: 'دسته‌بندی',
  collections: 'کالکشن',
  brands: 'برند',
  discounts: 'تخفیف',
  orders: 'سفارش',
  reviews: 'نقد و پرسش',
  gold: 'قیمت طلا',
  seo: 'سئو',
  roles: 'نقش‌ها',
};

export function AdminRolesPage() {
  return (
    <div className="space-y-6">
      <AdminCard title="سطح دسترسی و محدودیت‌ها">
        <p className="mb-4 text-sm text-slate-600">
          هر نقش فقط به بخش‌های مجاز در منوی پنل دسترسی دارد. برای تغییر نقش ادمین، فایل
          <code className="mx-1 bg-slate-100 px-1">AdminAuthContext</code> را ویرایش کنید
          (در production: جدول admin_users در بک‌اند).
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="py-2 text-right">نقش</th>
                {Object.keys(PERM_LABELS).map((p) => (
                  <th key={p} className="py-2 text-center text-xs">{PERM_LABELS[p]}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(Object.keys(ROLE_LABELS) as AdminRole[]).map((role) => (
                <tr key={role} className="border-b">
                  <td className="py-3 font-medium">{ROLE_LABELS[role]}</td>
                  {Object.keys(PERM_LABELS).map((perm) => (
                    <td key={perm} className="py-3 text-center">
                      {ROLE_PERMISSIONS[role].includes(perm as keyof typeof PERM_LABELS) ? '✓' : '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AdminCard>
    </div>
  );
}
