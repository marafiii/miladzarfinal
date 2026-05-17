import { useEffect, useState } from 'react';
import { AdminCard } from '../components/ui/AdminCard';
import { adminGet, adminPost, adminDelete } from '../services/admin-api';

interface Brand { id: string; name: string; slug: string; isActive: boolean }

export function AdminBrandsPage() {
  const [items, setItems] = useState<Brand[]>([]);
  const [form, setForm] = useState({ name: '', slug: '' });

  const load = () => adminGet<Brand[]>('/v1/internal/brands').then(setItems).catch(() => []);
  useEffect(() => { load(); }, []);

  const create = async () => {
    await adminPost('/v1/internal/brands', form);
    setForm({ name: '', slug: '' });
    load();
  };

  return (
    <div className="space-y-6">
      <AdminCard title="برند جدید">
        <div className="flex gap-2">
          <input className="flex-1 rounded border px-3 py-2 text-sm" placeholder="نام" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="w-40 rounded border px-3 py-2 text-sm" placeholder="slug" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} dir="ltr" />
          <button type="button" onClick={create} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white">ایجاد</button>
        </div>
      </AdminCard>
      <AdminCard title="برندها">
        <ul className="divide-y text-sm">
          {items.map((b) => (
            <li key={b.id} className="flex justify-between py-3">
              <span>{b.name}</span>
              <button type="button" onClick={() => adminDelete(`/v1/internal/brands/${b.id}`).then(load)} className="text-red-600 text-xs">حذف</button>
            </li>
          ))}
        </ul>
      </AdminCard>
    </div>
  );
}
