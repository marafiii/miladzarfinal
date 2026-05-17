import { NavLink } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';
import type { AdminPermission } from '../../types/permissions';

const links: { to: string; label: string; perm: AdminPermission; icon: string }[] = [
  { to: '/admin', label: 'داشبورد', perm: 'dashboard', icon: '▣' },
  { to: '/admin/users', label: 'کاربران', perm: 'users', icon: '👤' },
  { to: '/admin/products', label: 'محصولات', perm: 'products', icon: '◇' },
  { to: '/admin/attributes', label: 'ویژگی‌ها', perm: 'attributes', icon: '⚙' },
  { to: '/admin/categories', label: 'دسته‌بندی', perm: 'categories', icon: '▤' },
  { to: '/admin/collections', label: 'کالکشن‌ها', perm: 'collections', icon: '◈' },
  { to: '/admin/brands', label: 'برندها', perm: 'brands', icon: '◆' },
  { to: '/admin/orders', label: 'سفارش‌ها', perm: 'orders', icon: '📦' },
  { to: '/admin/discounts', label: 'تخفیف‌ها', perm: 'discounts', icon: '%' },
  { to: '/admin/reviews', label: 'نقد و پرسش', perm: 'reviews', icon: '★' },
  { to: '/admin/gold', label: 'قیمت طلا', perm: 'gold', icon: '🥇' },
  { to: '/admin/seo', label: 'سئو', perm: 'seo', icon: '🔍' },
  { to: '/admin/roles', label: 'سطح دسترسی', perm: 'roles', icon: '🔐' },
];

export function AdminSidebar() {
  const { can, admin, logout } = useAdminAuth();
  const visible = links.filter((l) => can(l.perm));

  return (
    <aside className="flex w-60 shrink-0 flex-col bg-slate-900 text-slate-200">
      <div className="border-b border-slate-700 px-5 py-5">
        <p className="text-lg font-bold text-white">پنل مدیریت</p>
        <p className="text-xs text-slate-400">میلادزار · Admin</p>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
        {visible.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.to === '/admin'}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                isActive
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`
            }
          >
            <span>{l.icon}</span>
            {l.label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-slate-700 p-4">
        <p className="truncate text-xs text-slate-400">{admin?.email}</p>
        <button
          type="button"
          onClick={logout}
          className="mt-2 text-xs text-red-400 hover:text-red-300"
        >
          خروج
        </button>
        <a href="/" className="mt-1 block text-xs text-indigo-400 hover:underline">
          پنل کاربری ←
        </a>
      </div>
    </aside>
  );
}
