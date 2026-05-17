import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { GoldPriceHistoryPoint } from '../../types';

export function GoldPriceChart({ data }: { data: GoldPriceHistoryPoint[] }) {
  const chartData = data.map((d) => ({
    time: new Date(d.createdAt).toLocaleTimeString('fa-IR', {
      hour: '2-digit',
      minute: '2-digit',
    }),
    price24: d.pricePerGram24k,
    price18: d.pricePerGram18k,
  }));

  if (!chartData.length) {
    return (
      <p className="py-12 text-center text-sm text-ink-400">
        داده‌ای برای نمودار موجود نیست
      </p>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={chartData}>
        <defs>
          <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d4a24a" stopOpacity={0.4} />
            <stop offset="100%" stopColor="#d4a24a" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#f2d9a8" />
        <XAxis dataKey="time" tick={{ fontSize: 11 }} stroke="#a89a8c" />
        <YAxis
          tick={{ fontSize: 11 }}
          stroke="#a89a8c"
          tickFormatter={(v) => `${(v / 1_000_000).toFixed(1)}M`}
        />
        <Tooltip
          formatter={(v: number) => [`${v.toLocaleString('fa-IR')} ریال`, '']}
          contentStyle={{ borderRadius: 12, border: '1px solid #f2d9a8' }}
        />
        <Area
          type="monotone"
          dataKey="price24"
          name="۲۴ عیار"
          stroke="#b8862e"
          fill="url(#goldGrad)"
          strokeWidth={2}
        />
        <Area
          type="monotone"
          dataKey="price18"
          name="۱۸ عیار"
          stroke="#9a6b24"
          fill="none"
          strokeWidth={1.5}
          strokeDasharray="4 4"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
