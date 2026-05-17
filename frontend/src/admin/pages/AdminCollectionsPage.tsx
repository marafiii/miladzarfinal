import { useEffect, useState } from 'react';
import { AdminCard } from '../components/ui/AdminCard';
import { adminGet, adminPost, adminPatch, adminDelete } from '../services/admin-api';

interface Collection {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
}

export function AdminCollectionsPage() {
  const [items, setItems] = useState<Collection[]>([]);
  const [form, setForm] = useState({ name: '', slug: '' });

  const load = () => adminGet<Collection[]>('/v1/internal/collections').then(setItems).catch(() => []);
  useEffect(() => { load(); }, []);

  const create = async () => {
    await adminPost('/v1/internal/collections', form);
    setForm({ name: '', slug: '' });
    load();
  };

  const remove = async (id: string) => {
    await adminDelete(`/v1/internal/collections/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <AdminCard title="کالکشن جدید">
        <div className="flex gap-2">
          <input className="flex-1 rounded border px-3 py-2 text-sm" placeholder="نام" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="w-40 rounded border px-3 py-2 text-sm" placeholder="slug" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} dir="ltr" />
          <button type="button" onClick={create} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white">ایجاد</button>
        </div>
      </AdminCard>
      <AdminCard title="لیست کالکشن‌ها">
        <ul className="divide-y text-sm">
          {items.map((c) => (
            <li key={c.id} className="flex justify-between py-3">
              <span>{c.name} <span className="text-slate-400 font-mono text-xs">{c.slug}</span></span>
              <button type="button" onClick={() => remove(c.id)} className="text-red-600 text-xs">حذف</button>
            </li>
          ))}
        </ul>
      </AdminCard>
    </div>
  );
}
