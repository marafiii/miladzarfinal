import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { StatCard } from '../components/ui/StatCard';
import { GoldPriceChart } from '../components/charts/GoldPriceChart';
import { formatPrice, VIP_LABELS, formatDateTime } from '../lib/format';
import * as goldService from '../services/gold.service';
import { getOrderStats } from '../services/order.service';
import { getDiscountUses, SAMPLE_ACTIVE_CODES } from '../services/discount.service';
import type { GoldPriceCurrent, GoldPriceHistoryPoint } from '../types';
import { Badge } from '../components/ui/Badge';

export function DashboardPage() {
  const { profile, user } = useAuth();
  const [gold, setGold] = useState<GoldPriceCurrent | null>(null);
  const [history, setHistory] = useState<GoldPriceHistoryPoint[]>([]);
  const orderStats = getOrderStats(user?.id);
  const usedCodes = user ? getDiscountUses(user.id) : [];

  useEffect(() => {
    goldService.getCurrentGoldPrice().then(setGold);
    goldService.getGoldPriceHistory(48).then(setHistory);
  }, []);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="کیف پول"
          value={formatPrice(profile?.walletBalance ?? 0)}
          sub="موجودی قابل استفاده"
          icon="💰"
        />
        <StatCard
          label="سطح VIP"
          value={VIP_LABELS[profile?.vipLevel ?? 'BRONZE'] ?? '—'}
          sub={`${profile?.loyaltyPoints ?? 0} امتیاز وفاداری`}
          icon="★"
        />
        <StatCard
          label="سفارش‌ها"
          value={String(orderStats.total)}
          sub={`${orderStats.processing} در حال پردازش`}
          icon="▤"
        />
        <StatCard
          label="خرید کل"
          value={formatPrice(profile?.totalPurchaseAmount ?? orderStats.totalSpent)}
          icon="◇"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card
          title="قیمت لحظه‌ای طلا (۲۴ عیار)"
          className="lg:col-span-2"
          action={
            gold && (
              <Badge color="success">
                {gold.source === 'API' ? 'API' : 'دستی'} ·{' '}
                {formatDateTime(gold.updatedAt)}
              </Badge>
            )
          }
        >
          {gold ? (
            <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { k: '۱۸', v: gold.pricePerGram18k },
                { k: '۲۱', v: gold.pricePerGram21k },
                { k: '۲۲', v: gold.pricePerGram22k },
                { k: '۲۴', v: gold.pricePerGram24k },
              ].map((row) => (
                <div key={row.k} className="rounded-xl bg-gold-50 p-3 text-center">
                  <p className="text-xs text-ink-500">عیار {row.k}</p>
                  <p className="mt-1 text-sm font-bold text-gold-700">
                    {(row.v / 10).toLocaleString('fa-IR')}
                    <span className="text-xs font-normal"> تومان/گرم</span>
                  </p>
                </div>
              ))}
            </div>
          ) : null}
          <GoldPriceChart data={history} />
        </Card>

        <div className="space-y-6">
          <Card title="کدهای تخفیف فعال">
            <ul className="space-y-2">
              {SAMPLE_ACTIVE_CODES.map((c) => (
                <li
                  key={c.code}
                  className="flex items-center justify-between rounded-xl bg-gold-50 px-3 py-2"
                >
                  <span className="font-mono text-sm font-bold text-gold-800">{c.code}</span>
                  <span className="text-xs text-ink-500">{c.value}٪</span>
                </li>
              ))}
            </ul>
            <Link to="/discounts" className="mt-3 block text-center text-sm text-gold-600 hover:underline">
              مشاهده همه
            </Link>
          </Card>

          <Card title="آخرین استفاده از تخفیف">
            {usedCodes.length === 0 ? (
              <p className="text-sm text-ink-400">هنوز استفاده‌ای ثبت نشده</p>
            ) : (
              <ul className="space-y-2">
                {usedCodes.slice(0, 3).map((u) => (
                  <li key={u.id} className="text-sm">
                    <span className="font-mono text-gold-700">{u.code}</span>
                    <span className="mr-2 text-ink-400">— {u.value}٪</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

      <Card title="خلاصه سفارشات اخیر">
        <div className="flex flex-wrap gap-4">
          <div className="rounded-xl bg-amber-50 px-4 py-3">
            <p className="text-2xl font-bold text-amber-800">{orderStats.pending}</p>
            <p className="text-xs text-amber-600">در انتظار پرداخت</p>
          </div>
          <div className="rounded-xl bg-sky-50 px-4 py-3">
            <p className="text-2xl font-bold text-sky-800">{orderStats.processing}</p>
            <p className="text-xs text-sky-600">در حال پردازش</p>
          </div>
          <div className="rounded-xl bg-emerald-50 px-4 py-3">
            <p className="text-2xl font-bold text-emerald-800">{orderStats.delivered}</p>
            <p className="text-xs text-emerald-600">تحویل شده</p>
          </div>
        </div>
        <Link to="/orders" className="mt-4 inline-block text-sm text-gold-600 hover:underline">
          مشاهده همه سفارش‌ها ←
        </Link>
      </Card>
    </div>
  );
}
