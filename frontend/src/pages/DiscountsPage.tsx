import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { formatDateTime } from '../lib/format';
import {
  getDiscountUses,
  validateDiscount,
  SAMPLE_ACTIVE_CODES,
} from '../services/discount.service';

export function DiscountsPage() {
  const { user } = useAuth();
  const [code, setCode] = useState('');
  const [validation, setValidation] = useState<string>('');
  const used = user ? getDiscountUses(user.id) : [];

  const check = async () => {
    if (!user || !code) return;
    try {
      const res = await validateDiscount(code, user.id);
      setValidation(res.valid ? `معتبر — ${res.value}٪ تخفیف` : 'نامعتبر');
    } catch {
      setValidation('خطا در بررسی کد');
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Card title="بررسی کد تخفیف">
        <div className="flex gap-2">
          <Input placeholder="کد تخفیف" value={code} onChange={(e) => setCode(e.target.value)} dir="ltr" className="flex-1" />
          <Button variant="secondary" onClick={check}>بررسی</Button>
        </div>
        {validation && <p className="mt-2 text-sm text-ink-600">{validation}</p>}
      </Card>

      <Card title="کدهای فعال (نمونه)">
        <ul className="space-y-2">
          {SAMPLE_ACTIVE_CODES.map((c) => (
            <li key={c.code} className="flex justify-between rounded-xl border border-gold-100 px-4 py-3">
              <span className="font-mono font-bold text-gold-800">{c.code}</span>
              <Badge>{c.value}٪ — {c.description}</Badge>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="کدهای استفاده‌شده">
        {used.length === 0 ? (
          <p className="text-ink-400">هنوز کدی استفاده نکرده‌اید.</p>
        ) : (
          <ul className="divide-y divide-gold-100">
            {used.map((u) => (
              <li key={u.id} className="flex justify-between py-3 text-sm">
                <span className="font-mono text-gold-700">{u.code}</span>
                <span>{u.value}٪ · {formatDateTime(u.usedAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
