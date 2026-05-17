import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';
import { AdminCard } from '../components/ui/AdminCard';
import { GoldPriceChart } from '../../components/charts/GoldPriceChart';
import { formatPrice, formatDateTime } from '../../lib/format';
import { getDashboardAnalytics } from '../services/admin-mock-data';
import { listLowStockProducts } from '../services/admin-catalog.service';
import { listAdminUsers } from '../services/admin-users.service';
import * as goldService from '../../services/gold.service';
import { adminGet } from '../services/admin-api';
import type { GoldPriceCurrent, GoldPriceHistoryPoint } from '../../types';

const COLORS = ['#6366f1', '#8b5cf6', '#a78bfa', '#c4b5fd'];

export function AdminDashboardPage() {
  const [vipStats, setVipStats] = useState({ total: 0, revenue: 0 });
  const analytics = useMemo(() => getDashboardAnalytics(vipStats), [vipStats]);
  const [gold, setGold] = useState<GoldPriceCurrent | null>(null);
  const [history, setHistory] = useState<GoldPriceHistoryPoint[]>([]);
  const [pendingReviews, setPendingReviews] = useState<unknown[]>([]);
  const [pendingQuestions, setPendingQuestions] = useState<unknown[]>([]);
  const [lowStock, setLowStock] = useState<{ name: string; stock: number }[]>([]);

  useEffect(() => {
    goldService.getCurrentGoldPrice().then(setGold);
    goldService.getGoldPriceHistory(48).then(setHistory);
    adminGet<unknown[]>('/v1/internal/reviews/pending').then(setPendingReviews).catch(() => []);
    adminGet<unknown[]>('/v1/internal/questions/pending').then(setPendingQuestions).catch(() => []);
    listLowStockProducts(5).then(setLowStock).catch(() => setLowStock([]));
    listAdminUsers({ limit: 200, vip: true })
      .then((r) => {
        const revenue = r.items
          .filter((u) => u.vipLevel === 'PLATINUM' || u.vipLevel === 'GOLD')
          .reduce((s, u) => s + u.totalPurchaseAmount, 0);
        setVipStats({ total: r.total, revenue });
      })
      .catch(() => setVipStats({ total: 0, revenue: 0 }));
  }, []);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminCard className="!p-4">
          <p className="text-xs text-slate-500">فروش امروز (نمونه)</p>
          <p className="text-2xl font-bold text-slate-800">
            {formatPrice(analytics.daily[analytics.daily.length - 1]?.sales ?? 0)}
          </p>
        </AdminCard>
        <AdminCard className="!p-4">
          <p className="text-xs text-slate-500">کاربران VIP</p>
          <p className="text-2xl font-bold text-indigo-600">{vipStats.total}</p>
          <p className="text-xs text-slate-400">درآمد: {formatPrice(vipStats.revenue)}</p>
        </AdminCard>
        <AdminCard className="!p-4">
          <p className="text-xs text-slate-500">سفارش در انتظار</p>
          <p className="text-2xl font-bold text-amber-600">
            {analytics.orders.filter((o) => o.status === 'PENDING').length}
          </p>
        </AdminCard>
        <AdminCard className="!p-4">
          <p className="text-xs text-slate-500">موجودی کم (&lt;5)</p>
          <p className="text-2xl font-bold text-red-600">{lowStock.length}</p>
        </AdminCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <AdminCard title="فروش هفتگی (نمونه)">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={analytics.daily}>
              <XAxis dataKey="day" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={(v) => `${(v / 1e6).toFixed(0)}M`} />
              <Tooltip formatter={(v: number) => formatPrice(v)} />
              <Bar dataKey="sales" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </AdminCard>
        <AdminCard title="درآمد بر اساس دسته‌بندی (نمونه)">
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={analytics.byCategory} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                {analytics.byCategory.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </AdminCard>
      </div>

      <AdminCard
        title="قیمت طلا"
        action={gold && <span className="text-xs text-slate-500">{formatDateTime(gold.updatedAt)}</span>}
      >
        {gold && (
          <p className="mb-4 text-sm">
            ۲۴ عیار: <strong>{formatPrice(gold.pricePerGram24k)}</strong> / گرم
          </p>
        )}
        <GoldPriceChart data={history} />
        <Link to="/admin/gold" className="mt-3 inline-block text-sm text-indigo-600 hover:underline">
          مدیریت قیمت طلا →
        </Link>
      </AdminCard>

      <div className="grid gap-6 lg:grid-cols-3">
        <AdminCard title={`نقدهای منتظر (${pendingReviews.length})`}>
          {pendingReviews.length === 0 ? (
            <p className="text-sm text-slate-400">موردی نیست</p>
          ) : (
            <Link to="/admin/reviews" className="text-sm text-indigo-600">بررسی →</Link>
          )}
        </AdminCard>
        <AdminCard title={`سوالات منتظر (${pendingQuestions.length})`}>
          <Link to="/admin/reviews" className="text-sm text-indigo-600">پاسخ‌دهی →</Link>
        </AdminCard>
        <AdminCard title="آخرین سفارش‌ها (نمونه)">
          <ul className="space-y-2 text-sm">
            {analytics.orders.slice(0, 3).map((o) => (
              <li key={o.id} className="flex justify-between">
                <span>{o.orderNumber}</span>
                <span className="text-slate-500">{formatPrice(o.totalAmount)}</span>
              </li>
            ))}
          </ul>
          <Link to="/admin/orders" className="mt-2 text-sm text-indigo-600">همه سفارش‌ها →</Link>
        </AdminCard>
      </div>

      {lowStock.length > 0 && (
        <AdminCard title="⚠️ هشدار کمبود موجودی">
          <ul className="divide-y text-sm">
            {lowStock.map((p) => (
              <li key={p.name} className="flex justify-between py-2">
                <span>{p.name}</span>
                <span className="font-bold text-red-600">{p.stock} عدد</span>
              </li>
            ))}
          </ul>
        </AdminCard>
      )}
    </div>
  );
}
