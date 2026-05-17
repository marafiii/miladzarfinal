import { useEffect, useState } from 'react';
import { AdminCard } from '../components/ui/AdminCard';
import { formatPrice } from '../../lib/format';
import { adminPost, adminPatch, adminDelete } from '../services/admin-api';

interface ProductRow {
  id: string;
  name: string;
  slug: string;
  sku?: string | null;
  basePrice?: number | null;
  stockQuantity?: number;
  isActive?: boolean;
  availability?: string;
  ratingAverage?: number | null;
  metaTitle?: string | null;
}

export function AdminProductsPage() {
  const [items, setItems] = useState<ProductRow[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', slug: '', basePrice: '', stockQuantity: '0' });
  const [editId, setEditId] = useState<string | null>(null);

  const load = () => {
    fetch(`${import.meta.env.VITE_API_URL ?? '/api'}/v1/client/products?limit=50`)
      .then((r) => r.json())
      .then((j: { data?: ProductRow[] }) => setItems(j.data ?? []))
      .catch(() => setItems([]));
  };

  useEffect(() => { load(); }, []);

  const save = async () => {
    const body = {
      name: form.name,
      slug: form.slug,
      basePrice: Number(form.basePrice) || undefined,
      stockQuantity: Number(form.stockQuantity) || 0,
      isActive: true,
    };
    if (editId) {
      await adminPatch(`/v1/internal/products/${editId}`, body);
    } else {
      await adminPost('/v1/internal/products', body);
    }
    setShowForm(false);
    setEditId(null);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm('حذف محصول؟')) return;
    await adminDelete(`/v1/internal/products/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={() => { setShowForm(true); setEditId(null); setForm({ name: '', slug: '', basePrice: '', stockQuantity: '0' }); }}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white"
        >
          + محصول جدید
        </button>
      </div>

      {showForm && (
        <AdminCard title={editId ? 'ویرایش محصول' : 'محصول جدید'}>
          <div className="grid gap-3 sm:grid-cols-2">
            <input className="rounded border px-3 py-2 text-sm" placeholder="نام" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input className="rounded border px-3 py-2 text-sm" placeholder="slug" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} dir="ltr" />
            <input className="rounded border px-3 py-2 text-sm" placeholder="قیمت" value={form.basePrice} onChange={(e) => setForm({ ...form, basePrice: e.target.value })} />
            <input className="rounded border px-3 py-2 text-sm" placeholder="موجودی" value={form.stockQuantity} onChange={(e) => setForm({ ...form, stockQuantity: e.target.value })} />
          </div>
          <div className="mt-4 flex gap-2">
            <button type="button" onClick={save} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white">ذخیره</button>
            <button type="button" onClick={() => setShowForm(false)} className="rounded-lg border px-4 py-2 text-sm">انصراف</button>
          </div>
        </AdminCard>
      )}

      <AdminCard title={`محصولات (${items.length})`}>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-slate-500">
              <th className="py-2 text-right">نام</th>
              <th className="py-2 text-right">slug</th>
              <th className="py-2 text-right">قیمت</th>
              <th className="py-2 text-right">موجودی</th>
              <th className="py-2 text-right">امتیاز</th>
              <th className="py-2" />
            </tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id} className="border-b">
                <td className="py-2">{p.name}</td>
                <td className="py-2 font-mono text-xs" dir="ltr">{p.slug}</td>
                <td className="py-2">{p.basePrice ? formatPrice(p.basePrice) : '—'}</td>
                <td className={`py-2 ${(p.stockQuantity ?? 0) < 5 ? 'text-red-600 font-bold' : ''}`}>
                  {p.stockQuantity ?? 0}
                </td>
                <td className="py-2">{p.ratingAverage?.toFixed(1) ?? '—'}</td>
                <td className="py-2 space-x-2 space-x-reverse">
                  <button type="button" className="text-indigo-600 text-xs" onClick={() => {
                    setEditId(p.id);
                    setForm({ name: p.name, slug: p.slug, basePrice: String(p.basePrice ?? ''), stockQuantity: String(p.stockQuantity ?? 0) });
                    setShowForm(true);
                  }}>ویرایش</button>
                  <button type="button" className="text-red-600 text-xs" onClick={() => remove(p.id)}>حذف</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </AdminCard>
    </div>
  );
}
