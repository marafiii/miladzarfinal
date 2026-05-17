import { useEffect, useState } from 'react';
import { AdminCard } from '../components/ui/AdminCard';
import { adminPost, adminPatch, adminDelete } from '../services/admin-api';

interface CatNode {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
  children?: CatNode[];
}

export function AdminCategoriesPage() {
  const [tree, setTree] = useState<CatNode[]>([]);
  const [form, setForm] = useState({ name: '', slug: '', parentId: '' });

  const load = () => {
    fetch(`${import.meta.env.VITE_API_URL ?? '/api'}/v1/client/category?all=true`)
      .then((r) => r.json())
      .then((j: { data?: CatNode[] }) => setTree(j.data ?? []))
      .catch(() => setTree([]));
  };

  useEffect(() => { load(); }, []);

  const create = async () => {
    await adminPost('/v1/internal/category', {
      name: form.name,
      slug: form.slug || undefined,
      parentId: form.parentId || null,
    });
    setForm({ name: '', slug: '', parentId: '' });
    load();
  };

  const remove = async (id: string) => {
    if (!confirm('حذف دسته؟')) return;
    await adminDelete(`/v1/internal/category/${id}?cascade=true`);
    load();
  };

  return (
    <div className="space-y-6">
      <AdminCard title="دسته‌بندی جدید (تودرتو)">
        <div className="grid gap-3 sm:grid-cols-3">
          <input className="rounded border px-3 py-2 text-sm" placeholder="نام" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="rounded border px-3 py-2 text-sm" placeholder="slug" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} dir="ltr" />
          <input className="rounded border px-3 py-2 text-sm" placeholder="parent_id (اختیاری)" value={form.parentId} onChange={(e) => setForm({ ...form, parentId: e.target.value })} dir="ltr" />
        </div>
        <button type="button" onClick={create} className="mt-3 rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white">ایجاد</button>
      </AdminCard>

      <AdminCard title="درخت دسته‌بندی">
        <CatTree nodes={tree} depth={0} onDelete={remove} />
      </AdminCard>
    </div>
  );
}

function CatTree({ nodes, depth, onDelete }: { nodes: CatNode[]; depth: number; onDelete: (id: string) => void }) {
  return (
    <ul className={depth > 0 ? 'mr-6 border-r border-slate-200 pr-4' : ''}>
      {nodes.map((n) => (
        <li key={n.id} className="py-2">
          <div className="flex items-center justify-between">
            <span>
              {'—'.repeat(depth)} {n.name}
              <span className="mr-2 font-mono text-xs text-slate-400">{n.slug}</span>
              {!n.isActive && <span className="text-red-500 text-xs">غیرفعال</span>}
            </span>
            <button type="button" onClick={() => onDelete(n.id)} className="text-xs text-red-600">حذف</button>
          </div>
          {n.children && n.children.length > 0 && (
            <CatTree nodes={n.children} depth={depth + 1} onDelete={onDelete} />
          )}
        </li>
      ))}
    </ul>
  );
}
