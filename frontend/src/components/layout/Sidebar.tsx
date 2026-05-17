import { NavLink } from 'react-router-dom';

const links = [
  { to: '/', label: 'داشبورد', icon: '◈' },
  { to: '/profile', label: 'پروفایل', icon: '◎' },
  { to: '/kyc', label: 'احراز هویت', icon: '✓' },
  { to: '/security', label: 'امنیت', icon: '🔒' },
  { to: '/orders', label: 'سفارش‌ها', icon: '▤' },
  { to: '/products', label: 'محصولات', icon: '◇' },
  { to: '/wishlist', label: 'علاقه‌مندی', icon: '♡' },
  { to: '/cart', label: 'سبد خرید', icon: '🛒' },
  { to: '/reviews', label: 'نقد و پرسش', icon: '★' },
  { to: '/discounts', label: 'کدهای تخفیف', icon: '%' },
];

export function Sidebar() {
  return (
    <aside className="flex w-56 shrink-0 flex-col border-l border-gold-200/60 bg-ink-900 text-white">
      <div className="border-b border-white/10 px-5 py-6">
        <p className="text-lg font-bold tracking-tight text-gold-300">میلادزار</p>
        <p className="text-xs text-white/50">پنل کاربری</p>
      </div>
      <nav className="flex-1 space-y-0.5 p-3">
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                isActive
                  ? 'bg-gold-500/20 text-gold-200'
                  : 'text-white/70 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            <span className="text-base opacity-80">{l.icon}</span>
            {l.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
