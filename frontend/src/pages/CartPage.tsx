import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { formatPrice } from '../lib/format';
import * as discountService from '../services/discount.service';

export function CartPage() {
  const { user } = useAuth();
  const { items, total, updateQuantity, removeItem, clear } = useCart();
  const [code, setCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [discountMsg, setDiscountMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const applyCode = async () => {
    if (!user || !code.trim()) return;
    setLoading(true);
    setDiscountMsg('');
    try {
      const res = await discountService.applyDiscount(code.trim(), user.id);
      if (res.valid) {
        const amount =
          res.type === 'PERCENT'
            ? Math.round(total * (res.value / 100))
            : Math.min(total, res.value);
        setDiscount(amount);
        setDiscountMsg(
          `کد ${res.code} — ${res.type === 'PERCENT' ? `${res.value}٪` : formatPrice(res.value)} تخفیف اعمال شد`,
        );
      }
    } catch (err) {
      setDiscountMsg(err instanceof Error ? err.message : 'کد نامعتبر');
      setDiscount(0);
    } finally {
      setLoading(false);
    }
  };

  const finalTotal = Math.max(0, total - discount);

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card title={`سبد خرید (${items.length} قلم)`} className="lg:col-span-2">
        {items.length === 0 ? (
          <p className="text-ink-400">سبد خرید خالی است.</p>
        ) : (
          <ul className="divide-y divide-gold-100">
            {items.map((item) => (
              <li key={`${item.productId}-${item.variantId}`} className="flex gap-4 py-4">
                <div className="h-16 w-16 shrink-0 rounded-xl bg-gold-100" />
                <div className="flex-1">
                  <p className="font-medium">{item.name}</p>
                  <p className="text-sm text-gold-700">{formatPrice(item.unitPrice)}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      className="rounded-lg border px-2"
                      onClick={() => updateQuantity(item.productId, item.quantity - 1, item.variantId)}
                    >
                      −
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      className="rounded-lg border px-2"
                      onClick={() => updateQuantity(item.productId, item.quantity + 1, item.variantId)}
                    >
                      +
                    </button>
                    <button
                      type="button"
                      className="mr-auto text-xs text-red-600"
                      onClick={() => removeItem(item.productId, item.variantId)}
                    >
                      حذف
                    </button>
                  </div>
                </div>
                <p className="font-bold">{formatPrice(item.unitPrice * item.quantity)}</p>
              </li>
            ))}
          </ul>
        )}
        {items.length > 0 && (
          <Button variant="ghost" className="mt-4 !text-xs" onClick={clear}>خالی کردن سبد</Button>
        )}
      </Card>

      <Card title="خلاصه پرداخت">
        <div className="space-y-2 text-sm">
          <p className="flex justify-between"><span>جمع</span><span>{formatPrice(total)}</span></p>
          {discount > 0 && (
            <p className="flex justify-between text-emerald-600">
              <span>تخفیف</span><span>−{formatPrice(discount)}</span>
            </p>
          )}
          <p className="flex justify-between border-t border-gold-100 pt-2 text-lg font-bold">
            <span>قابل پرداخت</span><span>{formatPrice(finalTotal)}</span>
          </p>
        </div>
        <div className="mt-4 space-y-2">
          <Input placeholder="کد تخفیف" value={code} onChange={(e) => setCode(e.target.value)} dir="ltr" />
          <Button variant="secondary" className="w-full" onClick={applyCode} loading={loading}>
            اعمال کد
          </Button>
          {discountMsg && <p className="text-xs text-ink-500">{discountMsg}</p>}
        </div>
        <Button className="mt-4 w-full" disabled={items.length === 0}>تکمیل خرید</Button>
      </Card>
    </div>
  );
}
