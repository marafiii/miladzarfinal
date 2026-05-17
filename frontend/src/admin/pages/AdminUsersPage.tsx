import { useEffect, useState } from 'react';
import { AdminCard } from '../components/ui/AdminCard';
import { VIP_LABELS, KYC_LABELS, formatPrice } from '../../lib/format';
import {
  listAdminUsers,
  updateAdminUser,
  type AdminUserRow,
} from '../services/admin-users.service';
import { ROLE_LABELS, type AdminRole } from '../types/permissions';

export function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [filter, setFilter] = useState<'all' | 'vip' | 'active'>('all');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    listAdminUsers({
      limit: 100,
      vip: filter === 'vip',
      active: filter === 'active',
    })
      .then((r) => setUsers(r.items))
      .catch(() => setUsers([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filter]);

  const toggleBlock = async (userId: string, current: string) => {
    const next = current === 'BLOCKED' ? 'ACTIVE' : 'BLOCKED';
    await updateAdminUser(userId, { accountStatus: next });
    load();
  };

  const setVip = async (userId: string, vip: string) => {
    await updateAdminUser(userId, { vipLevel: vip });
    load();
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
            {f === 'all' ? 'همه' : f === 'vip' ? 'VIP' : 'خریدار فعال'}
          </button>
        ))}
      </div>

      <AdminCard title={`کاربران (${users.length})${loading ? ' — بارگذاری...' : ''}`}>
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
                <th className="py-2" />
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <UserRow
                  key={u.userId}
                  user={u}
                  onBlock={() => toggleBlock(u.userId, u.accountStatus)}
                  onVip={(v) => setVip(u.userId, v)}
                />
              ))}
            </tbody>
          </table>
        </div>
      </AdminCard>

      <AdminCard title="سطح دسترسی ادمین‌ها">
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
  user: AdminUserRow;
  onBlock: () => void;
  onVip: (v: string) => void;
}) {
  const blocked = u.accountStatus === 'BLOCKED';
  const name = [u.firstName, u.lastName].filter(Boolean).join(' ') || '—';
  const phone = u.phone ?? u.userPhone ?? '—';

  return (
    <tr className={`border-b ${blocked ? 'bg-red-50' : ''}`}>
      <td className="py-3">{name}</td>
      <td className="py-3" dir="ltr">{phone}</td>
      <td className="py-3">
        <select
          value={u.vipLevel}
          onChange={(e) => onVip(e.target.value)}
          className="rounded border text-xs"
        >
          {Object.keys(VIP_LABELS).map((k) => (
            <option key={k} value={k}>{VIP_LABELS[k as keyof typeof VIP_LABELS]}</option>
          ))}
        </select>
      </td>
      <td className="py-3">{KYC_LABELS[u.kycStatus as keyof typeof KYC_LABELS] ?? u.kycStatus}</td>
      <td className="py-3">{formatPrice(u.walletBalance)}</td>
      <td className="py-3">{formatPrice(u.totalPurchaseAmount)}</td>
      <td className="py-3">
        <button
          type="button"
          onClick={onBlock}
          className={`text-xs ${blocked ? 'text-emerald-600' : 'text-red-600'}`}
        >
          {blocked ? 'فعال‌سازی' : 'مسدود'}
        </button>
      </td>
    </tr>
  );
}
