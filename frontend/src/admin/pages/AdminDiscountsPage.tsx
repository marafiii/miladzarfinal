import { useEffect, useState } from 'react';
import { AdminCard } from '../components/ui/AdminCard';
import { formatDateTime } from '../../lib/format';
import { adminGet, adminPost } from '../services/admin-api';

interface DiscountCode {
  id: string;
  code: string;
  value: number;
  scope: string;
  usedCount: number;
  maxUses?: number | null;
  isActive: boolean;
  expiresAt?: string | null;
}

export function AdminDiscountsPage() {
  const [codes, setCodes] = useState<DiscountCode[]>([]);
  const [form, setForm] = useState({
    value: '10', scope: 'GENERAL', manualCode: '', maxUses: '', expiresAt: '',
  });

  const load = () => {
    adminGet<{ items?: DiscountCode[] } | DiscountCode[]>('/v1/internal/discount-codes?limit=50')
      .then((d) => {
        if (Array.isArray(d)) setCodes(d);
        else setCodes((d as { items?: DiscountCode[] }).items ?? []);
      })
      .catch(() => setCodes([]));
  };

  useEffect(() => { load(); }, []);

  const create = async () => {
    await adminPost('/v1/internal/discount-codes', {
      type: 'PERCENTAGE',
      value: Number(form.value),
      scope: form.scope,
      manualCode: form.manualCode || null,
      maxUses: form.maxUses ? Number(form.maxUses) : null,
      expiresAt: form.expiresAt || null,
    });
    load();
  };

  return (
    <div className="space-y-6">
      <AdminCard title="ایجاد کد تخفیف">
        <div className="grid gap-3 sm:grid-cols-2">
          <input className="rounded border px-3 py-2 text-sm" placeholder="کد دستی (خالی = ۶ رقمی)" value={form.manualCode} onChange={(e) => setForm({ ...form, manualCode: e.target.value })} dir="ltr" />
          <input className="rounded border px-3 py-2 text-sm" placeholder="درصد (۱–۱۰۰)" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} />
          <select className="rounded border px-3 py-2 text-sm" value={form.scope} onChange={(e) => setForm({ ...form, scope: e.target.value })}>
            <option value="GENERAL">عمومی</option>
            <option value="USER_SPECIFIC">اختصاصی</option>
          </select>
          <input className="rounded border px-3 py-2 text-sm" placeholder="حداکثر استفاده" value={form.maxUses} onChange={(e) => setForm({ ...form, maxUses: e.target.value })} />
        </div>
        <button type="button" onClick={create} className="mt-3 rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white">ایجاد</button>
      </AdminCard>

      <AdminCard title="کدهای تخفیف">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-slate-500">
              <th className="py-2 text-right">کد</th>
              <th className="py-2 text-right">درصد</th>
              <th className="py-2 text-right">استفاده</th>
              <th className="py-2 text-right">انقضا</th>
            </tr>
          </thead>
          <tbody>
            {codes.map((c) => (
              <tr key={c.id} className="border-b">
                <td className="py-2 font-mono">{c.code}</td>
                <td className="py-2">{c.value}٪</td>
                <td className="py-2">{c.usedCount}{c.maxUses ? ` / ${c.maxUses}` : ''}</td>
                <td className="py-2">{c.expiresAt ? formatDateTime(c.expiresAt) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 text-xs text-slate-400">
          هر کاربر فقط یک‌بار می‌تواند از هر کد استفاده کند (discount_code_uses).
        </p>
      </AdminCard>
    </div>
  );
}
