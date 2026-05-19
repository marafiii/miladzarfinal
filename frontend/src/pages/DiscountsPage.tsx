import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { formatDateTime } from '../lib/format';
import {
  formatDiscountLabel,
  getDiscountUses,
  isPercentageDiscount,
  validateDiscount,
} from '../services/discount.service';
import type { DiscountUse } from '../types';

export function DiscountsPage() {
  const { user } = useAuth();
  const [code, setCode] = useState('');
  const [validation, setValidation] = useState('');
  const [used, setUsed] = useState<DiscountUse[]>([]);

  useEffect(() => {
    if (!user) return;
    getDiscountUses(user.id).then(setUsed);
  }, [user]);

  const check = async () => {
    if (!user || !code) return;
    try {
      const res = await validateDiscount(code, user.id);
      setValidation(
        res.valid
          ? `معتبر — ${formatDiscountLabel(res.value, res.type)} تخفیف`
          : res.message ?? 'نامعتبر',
      );
    } catch (err) {
      setValidation(err instanceof Error ? err.message : 'خطا در بررسی کد');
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

      <Card title="کدهای استفاده‌شده">
        {used.length === 0 ? (
          <p className="text-ink-400">هنوز کدی استفاده نکرده‌اید.</p>
        ) : (
          <ul className="divide-y divide-gold-100">
            {used.map((u) => (
              <li key={u.id} className="flex justify-between py-3 text-sm">
                <span className="font-mono text-gold-700">{u.code}</span>
                <span>
                  {u.value}{isPercentageDiscount(u.type) ? '٪' : ' تومان'} · {formatDateTime(u.usedAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
