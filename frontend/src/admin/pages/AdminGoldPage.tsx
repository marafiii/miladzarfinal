import { useEffect, useState } from 'react';
import { AdminCard } from '../components/ui/AdminCard';
import { GoldPriceChart } from '../../components/charts/GoldPriceChart';
import { formatPrice, formatDateTime } from '../../lib/format';
import * as goldService from '../../services/gold.service';
import { adminGet, adminPost } from '../services/admin-api';
import type { GoldPriceCurrent, GoldPriceHistoryPoint } from '../../types';

export function AdminGoldPage() {
  const [current, setCurrent] = useState<GoldPriceCurrent | null>(null);
  const [history, setHistory] = useState<GoldPriceHistoryPoint[]>([]);
  const [manual24, setManual24] = useState('');
  const [calc, setCalc] = useState({
    goldWeight: '3.2', karat: '18', wagePercent: '7', profitMarginPercent: '5',
  });
  const [calcResult, setCalcResult] = useState<{ finalPrice: number } | null>(null);

  const refresh = () => {
    goldService.getCurrentGoldPrice().then(setCurrent);
    goldService.getGoldPriceHistory(100).then(setHistory);
  };

  useEffect(() => { refresh(); }, []);

  const setManual = async () => {
    await adminPost('/v1/internal/gold-price/manual', {
      pricePerGram24k: Number(manual24),
    });
    refresh();
  };

  const forceApi = async () => {
    await adminPost('/v1/internal/gold-price/refresh', {});
    refresh();
  };

  const calculate = async () => {
    const res = await fetch(`${import.meta.env.VITE_API_URL ?? '/api'}/v1/client/gold-price/calculate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        goldWeight: Number(calc.goldWeight),
        karat: Number(calc.karat),
        wagePercent: Number(calc.wagePercent),
        profitMarginPercent: Number(calc.profitMarginPercent),
      }),
    });
    const j = await res.json();
    setCalcResult(j.data);
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-2">
        <AdminCard title="قیمت فعلی">
          {current && (
            <div className="space-y-2 text-sm">
              <p>منبع: <strong>{current.source}</strong></p>
              <p>۲۴ عیار: {formatPrice(current.pricePerGram24k)} / گرم</p>
              <p>۱۸ عیار: {formatPrice(current.pricePerGram18k)} / گرم</p>
              <p className="text-slate-400">{formatDateTime(current.updatedAt)}</p>
            </div>
          )}
          <div className="mt-4 flex gap-2">
            <button type="button" onClick={forceApi} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white">
              دریافت از API
            </button>
          </div>
        </AdminCard>

        <AdminCard title="ثبت دستی">
          <input
            className="w-full rounded border px-3 py-2 text-sm"
            placeholder="قیمت گرم ۲۴ عیار (ریال)"
            value={manual24}
            onChange={(e) => setManual24(e.target.value)}
            dir="ltr"
          />
          <button type="button" onClick={setManual} className="mt-3 rounded-lg border border-indigo-600 px-4 py-2 text-sm text-indigo-600">
            ذخیره قیمت دستی
          </button>
        </AdminCard>
      </div>

      <AdminCard title="نمودار تغییرات">
        <GoldPriceChart data={history} />
      </AdminCard>

      <AdminCard title="ماشین‌حساب قیمت محصول (وزن + عیار + اجرت)">
        <div className="grid gap-3 sm:grid-cols-4">
          <input className="rounded border px-3 py-2 text-sm" placeholder="وزن (گرم)" value={calc.goldWeight} onChange={(e) => setCalc({ ...calc, goldWeight: e.target.value })} />
          <select className="rounded border px-3 py-2 text-sm" value={calc.karat} onChange={(e) => setCalc({ ...calc, karat: e.target.value })}>
            {[18, 21, 22, 24].map((k) => <option key={k} value={k}>{k} عیار</option>)}
          </select>
          <input className="rounded border px-3 py-2 text-sm" placeholder="اجرت %" value={calc.wagePercent} onChange={(e) => setCalc({ ...calc, wagePercent: e.target.value })} />
          <input className="rounded border px-3 py-2 text-sm" placeholder="سود %" value={calc.profitMarginPercent} onChange={(e) => setCalc({ ...calc, profitMarginPercent: e.target.value })} />
        </div>
        <button type="button" onClick={calculate} className="mt-3 rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white">محاسبه</button>
        {calcResult && (
          <p className="mt-4 text-lg font-bold text-indigo-700">
            قیمت نهایی: {formatPrice(calcResult.finalPrice)}
          </p>
        )}
      </AdminCard>
    </div>
  );
}
