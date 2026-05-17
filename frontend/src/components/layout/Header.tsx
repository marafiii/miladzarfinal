import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { VIP_LABELS } from '../../lib/format';
import { Link } from 'react-router-dom';
import { Button } from '../ui/Button';

export function Header({ title }: { title: string }) {
  const { profile, user, logout } = useAuth();
  const { count } = useCart();

  return (
    <header className="flex items-center justify-between border-b border-gold-200/60 bg-white/80 px-6 py-4 backdrop-blur">
      <h1 className="text-lg font-bold text-ink-900">{title}</h1>
      <div className="flex items-center gap-4">
        <Link
          to="/cart"
          className="relative rounded-xl bg-gold-50 px-3 py-2 text-sm text-gold-700"
        >
          سبد ({count})
        </Link>
        {profile && (
          <span className="rounded-full bg-gold-100 px-3 py-1 text-xs font-medium text-gold-800">
            VIP {VIP_LABELS[profile.vipLevel] ?? profile.vipLevel}
          </span>
        )}
        <span className="text-sm text-ink-500">
          {profile?.firstName} {profile?.lastName}
        </span>
        <Button variant="ghost" onClick={logout} className="!py-1.5 !text-xs">
          خروج
        </Button>
        {!user && (
          <Link to="/login">
            <Button variant="secondary" className="!py-1.5 !text-xs">
              ورود
            </Button>
          </Link>
        )}
      </div>
    </header>
  );
}
