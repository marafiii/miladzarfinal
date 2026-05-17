import { useEffect, useState } from 'react';
import { AdminCard } from '../components/ui/AdminCard';
import { adminGet, adminPost, adminPatch, adminDelete } from '../services/admin-api';

interface Attribute {
  id: string;
  name: string;
  slug: string;
  displayName: string;
  filterType: string;
  inputType: string;
  isFiltrable: boolean;
  values?: { id: string; label: string; slug: string }[];
}

export function AdminAttributesPage() {
  const [attrs, setAttrs] = useState<Attribute[]>([]);
  const [form, setForm] = useState({
    name: '', slug: '', displayName: '', filterType: 'MULTI_SELECT', inputType: 'CHECKBOX',
  });

  const load = () => adminGet<Attribute[]>('/v1/internal/attributes').then(setAttrs).catch(() => setAttrs([]));
  useEffect(() => { load(); }, []);

  const create = async () => {
    await adminPost('/v1/internal/attributes', form);
    setForm({ name: '', slug: '', displayName: '', filterType: 'MULTI_SELECT', inputType: 'CHECKBOX' });
    load();
  };

  const addValue = async (attrId: string, label: string, slug: string) => {
    await adminPost(`/v1/internal/attributes/${attrId}/values`, { value: slug, label, slug });
    load();
  };

  const removeAttr = async (id: string) => {
    if (!confirm('حذف ویژگی؟')) return;
    await adminDelete(`/v1/internal/attributes/${id}`);
    load();
  };

  return (
    <section className="space-y-6">
      <AdminCard title="ویژگی جدید (فیلتر داینامیک)">
        <div className="grid gap-3 sm:grid-cols-3">
          <input className="rounded border px-3 py-2 text-sm" placeholder="نام" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="rounded border px-3 py-2 text-sm" placeholder="slug" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} dir="ltr" />
          <input className="rounded border px-3 py-2 text-sm" placeholder="نام نمایشی" value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} />
          <select className="rounded border px-3 py-2 text-sm" value={form.filterType} onChange={(e) => setForm({ ...form, filterType: e.target.value })}>
            <option value="MULTI_SELECT">چند انتخابی</option>
            <option value="SINGLE_SELECT">تک انتخابی</option>
            <option value="RANGE">محدوده</option>
            <option value="COLOR_SWATCH">رنگ</option>
            <option value="BOOLEAN">بله/خیر</option>
          </select>
        </div>
        <button type="button" onClick={create} className="mt-3 rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white">ایجاد</button>
      </AdminCard>

      {attrs.map((a) => (
        <AdminCard key={a.id} title={`${a.displayName} (${a.slug})`} action={
          <button type="button" onClick={() => removeAttr(a.id)} className="text-xs text-red-600">حذف</button>
        }>
          <p className="mb-2 text-xs text-slate-500">{a.filterType} · {a.inputType}</p>
          <div className="flex flex-wrap gap-2">
            {a.values?.map((v) => (
              <span key={v.id} className="rounded-full bg-indigo-50 px-3 py-1 text-xs text-indigo-800">{v.label}</span>
            ))}
          </div>
          <ValueForm onAdd={(label, slug) => addValue(a.id, label, slug)} />
        </AdminCard>
      ))}
    </section>
  );
}

function ValueForm({ onAdd }: { onAdd: (label: string, slug: string) => void }) {
  const [label, setLabel] = useState('');
  const [slug, setSlug] = useState('');
  return (
    <div className="mt-3 flex gap-2">
      <input className="rounded border px-2 py-1 text-xs flex-1" placeholder="برچسب" value={label} onChange={(e) => setLabel(e.target.value)} />
      <input className="rounded border px-2 py-1 text-xs w-24" placeholder="slug" value={slug} onChange={(e) => setSlug(e.target.value)} dir="ltr" />
      <button type="button" className="text-xs text-indigo-600" onClick={() => { onAdd(label, slug); setLabel(''); setSlug(''); }}>+</button>
    </div>
  );
}
