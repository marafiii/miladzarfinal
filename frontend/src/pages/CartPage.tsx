import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { formatPrice } from '../lib/format';
import {
  applyDiscount,
  calculateDiscountAmount,
  formatDiscountLabel,
} from '../services/discount.service';

interface AppliedDiscount {
  code: string;
  value: number;
  type: string;
}

export function CartPage() {
  const { user } = useAuth();
  const { items, total, updateQuantity, removeItem, clear } = useCart();
  const [code, setCode] = useState('');
  const [applied, setApplied] = useState<AppliedDiscount | null>(null);
  const [discount, setDiscount] = useState(0);
  const [discountMsg, setDiscountMsg] = useState('');
  const [discountError, setDiscountError] = useState(false);
  const [loading, setLoading] = useState(false);

  // با تغییر سبد، مبلغ تخفیف را دوباره محاسبه کن
  useEffect(() => {
    if (!applied) {
      setDiscount(0);
      return;
    }
    setDiscount(calculateDiscountAmount(total, applied.value, applied.type));
  }, [total, applied]);

  // سبد خالی → پاک کردن تخفیف
  useEffect(() => {
    if (items.length === 0) {
      setApplied(null);
      setDiscount(0);
      setCode('');
      setDiscountMsg('');
    }
  }, [items.length]);

  const applyCode = async () => {
    const trimmed = code.trim();
    if (!trimmed) return;

    if (!user) {
      setDiscountMsg('برای اعمال کد تخفیف ابتدا وارد حساب شوید.');
      setDiscountError(true);
      return;
    }

    if (items.length === 0) {
      setDiscountMsg('سبد خرید خالی است.');
      setDiscountError(true);
      return;
    }

    setLoading(true);
    setDiscountMsg('');
    setDiscountError(false);
    try {
      const res = await applyDiscount(trimmed, user.id);
      const next: AppliedDiscount = {
        code: res.code,
        value: res.value,
        type: res.type,
      };
      setApplied(next);
      const amount = calculateDiscountAmount(total, res.value, res.type);
      setDiscount(amount);
      setDiscountMsg(
        `کد ${res.code} — ${formatDiscountLabel(res.value, res.type)} تخفیف اعمال شد`,
      );
    } catch (err) {
      setApplied(null);
      setDiscount(0);
      setDiscountMsg(err instanceof Error ? err.message : 'کد نامعتبر');
      setDiscountError(true);
    } finally {
      setLoading(false);
    }
  };

  const removeDiscount = () => {
    setApplied(null);
    setDiscount(0);
    setCode('');
    setDiscountMsg('');
    setDiscountError(false);
  };

  const finalTotal = Math.max(0, total - discount);

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card title={`سبد خرید (${items.length} قلم)`} className="lg:col-span-2">
        {items.length === 0 ? (
          <div className="space-y-3">
            <p className="text-ink-400">سبد خرید خالی است.</p>
            <Link to="/products" className="text-sm text-gold-600 hover:underline">
              مشاهده محصولات
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-gold-100">
            {items.map((item) => (
              <li
                key={`${item.productId}-${item.variantId ?? ''}`}
                className="flex gap-4 py-4"
              >
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-gold-100">
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{item.name}</p>
                  <p className="text-sm text-gold-700">{formatPrice(item.unitPrice)}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      aria-label="کاهش تعداد"
                      className="rounded-lg border px-2 py-0.5"
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity - 1, item.variantId)
                      }
                    >
                      −
                    </button>
                    <span className="min-w-[1.5rem] text-center">{item.quantity}</span>
                    <button
                      type="button"
                      aria-label="افزایش تعداد"
                      className="rounded-lg border px-2 py-0.5"
                      onClick={() =>
                        updateQuantity(item.productId, item.quantity + 1, item.variantId)
                      }
                    >
                      +
                    </button>
                    <button
                      type="button"
                      className="mr-auto text-xs text-red-600 hover:underline"
                      onClick={() => removeItem(item.productId, item.variantId)}
                    >
                      حذف
                    </button>
                  </div>
                </div>
                <p className="shrink-0 font-bold">
                  {formatPrice(item.unitPrice * item.quantity)}
                </p>
              </li>
            ))}
          </ul>
        )}
        {items.length > 0 && (
          <Button variant="ghost" className="mt-4 !text-xs" onClick={clear}>
            خالی کردن سبد
          </Button>
        )}
      </Card>

      <Card title="خلاصه پرداخت">
        <div className="space-y-2 text-sm">
          <p className="flex justify-between">
            <span>جمع</span>
            <span>{formatPrice(total)}</span>
          </p>
          {discount > 0 && applied && (
            <p className="flex justify-between text-emerald-600">
              <span>تخفیف ({applied.code})</span>
              <span>−{formatPrice(discount)}</span>
            </p>
          )}
          <p className="flex justify-between border-t border-gold-100 pt-2 text-lg font-bold">
            <span>قابل پرداخت</span>
            <span>{formatPrice(finalTotal)}</span>
          </p>
        </div>

        <div className="mt-4 space-y-2">
          <Input
            placeholder="کد تخفیف"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                applyCode();
              }
            }}
            dir="ltr"
            disabled={loading || items.length === 0}
          />
          <div className="flex gap-2">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={applyCode}
              loading={loading}
              disabled={items.length === 0 || !code.trim()}
            >
              اعمال کد
            </Button>
            {applied && (
              <Button variant="ghost" onClick={removeDiscount} disabled={loading}>
                حذف
              </Button>
            )}
          </div>
          {discountMsg && (
            <p className={`text-xs ${discountError ? 'text-red-600' : 'text-emerald-600'}`}>
              {discountMsg}
            </p>
          )}
        </div>

        <Button className="mt-4 w-full" disabled={items.length === 0}>
          تکمیل خرید
        </Button>
        {applied && (
          <p className="mt-2 text-center text-xs text-ink-400">
            کد در زمان اعمال در حساب شما ثبت شده است.
          </p>
        )}
      </Card>
    </div>
  );
}
