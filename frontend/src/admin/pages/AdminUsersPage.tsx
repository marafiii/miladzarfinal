import { useState } from 'react';
import { AdminCard } from '../components/ui/AdminCard';
import { VIP_LABELS, KYC_LABELS, formatPrice } from '../../lib/format';
import {
  getAdminUsers,
  saveAdminUsers,
  type AdminManagedUser,
} from '../services/admin-mock-data';
import { ROLE_LABELS, type AdminRole } from '../types/permissions';

export function AdminUsersPage() {
  const [users, setUsers] = useState(getAdminUsers);
  const [filter, setFilter] = useState<'all' | 'vip' | 'active'>('all');

  const filtered = users.filter((u) => {
    if (filter === 'vip') return ['GOLD', 'PLATINUM', 'SILVER'].includes(u.vipLevel);
    if (filter === 'active') return u.orderCount > 3;
    return true;
  });

  const toggleBlock = (id: string) => {
    const next = users.map((u) =>
      u.id === id ? { ...u, isBlocked: !u.isBlocked, accountStatus: u.isBlocked ? 'ACTIVE' : 'BLOCKED' } : u,
    );
    setUsers(next);
    saveAdminUsers(next);
  };

  const setVip = (id: string, vip: string) => {
    const next = users.map((u) => (u.id === id ? { ...u, vipLevel: vip } : u));
    setUsers(next);
    saveAdminUsers(next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {(['all', 'vip', 'active'] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-lg px-3 py-1.5 text-sm ${filter === f ? 'bg-indigo-600 text-white' : 'bg-white border'}`}
          >
            {f === 'all' ? 'همه' : f === 'vip' ? 'VIP' : 'فعال (۳+ سفارش)'}
          </button>
        ))}
      </div>

      <AdminCard title={`کاربران (${filtered.length})`}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-slate-500">
                <th className="py-2 text-right">نام</th>
                <th className="py-2 text-right">موبایل</th>
                <th className="py-2 text-right">VIP</th>
                <th className="py-2 text-right">KYC</th>
                <th className="py-2 text-right">کیف پول</th>
                <th className="py-2 text-right">خرید کل</th>
                <th className="py-2 text-right">سفارش</th>
                <th className="py-2" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <UserRow key={u.id} user={u} onBlock={() => toggleBlock(u.id)} onVip={(v) => setVip(u.id, v)} />
              ))}
            </tbody>
          </table>
        </div>
      </AdminCard>

      <AdminCard title="سطح دسترسی ادمین‌ها (نمونه)">
        <ul className="space-y-2 text-sm">
          {(Object.keys(ROLE_LABELS) as AdminRole[]).map((r) => (
            <li key={r} className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
              <span>{ROLE_LABELS[r]}</span>
              <span className="text-slate-400 font-mono text-xs">{r}</span>
            </li>
          ))}
        </ul>
        <a href="/admin/roles" className="mt-3 inline-block text-sm text-indigo-600">تنظیم نقش‌ها →</a>
      </AdminCard>
    </div>
  );
}

function UserRow({
  user: u,
  onBlock,
  onVip,
}: {
  user: AdminManagedUser;
  onBlock: () => void;
  onVip: (v: string) => void;
}) {
  return (
    <tr className={`border-b ${u.isBlocked ? 'bg-red-50' : ''}`}>
      <td className="py-3">{u.firstName} {u.lastName}</td>
      <td className="py-3" dir="ltr">{u.phone}</td>
      <td className="py-3">
        <select
          value={u.vipLevel}
          onChange={(e) => onVip(e.target.value)}
          className="rounded border text-xs"
        >
          {Object.keys(VIP_LABELS).map((k) => (
            <option key={k} value={k}>{VIP_LABELS[k]}</option>
          ))}
        </select>
      </td>
      <td className="py-3">{KYC_LABELS[u.kycStatus]}</td>
      <td className="py-3">{formatPrice(u.walletBalance)}</td>
      <td className="py-3">{formatPrice(u.totalPurchaseAmount)}</td>
      <td className="py-3">{u.orderCount}</td>
      <td className="py-3">
        <button
          type="button"
          onClick={onBlock}
          className={`text-xs ${u.isBlocked ? 'text-emerald-600' : 'text-red-600'}`}
        >
          {u.isBlocked ? 'فعال‌سازی' : 'مسدود'}
        </button>
      </td>
    </tr>
  );
}
