import { useEffect, useState } from 'react';
import { AdminCard } from '../components/ui/AdminCard';
import { GoldPriceChart } from '../../components/charts/GoldPriceChart';
import { formatPrice, formatDateTime } from '../../lib/format';
import * as goldService from '../../services/gold.service';
import type { GoldCalcResult } from '../../services/gold.service';
import { adminPost } from '../services/admin-api';
import type { GoldPriceCurrent, GoldPriceHistoryPoint } from '../../types';

const KARATS: { label: string; key: keyof GoldPriceCurrent; value: number }[] = [
  { label: '۱۸ عیار (gold18)', key: 'pricePerGram18k', value: 18 },
  { label: '۲۱ عیار (gold21)', key: 'pricePerGram21k', value: 21 },
  { label: '۲۲ عیار (gold22)', key: 'pricePerGram22k', value: 22 },
  { label: '۲۴ عیار (gold24)', key: 'pricePerGram24k', value: 24 },
];

export function AdminGoldPage() {
  const [current, setCurrent]         = useState<GoldPriceCurrent | null>(null);
  const [history, setHistory]         = useState<GoldPriceHistoryPoint[]>([]);
  const [manual24, setManual24]       = useState('');
  const [manualBusy, setManualBusy]   = useState(false);
  const [apiBusy, setApiBusy]         = useState(false);
  const [calc, setCalc] = useState({
    goldWeight:          '3.2',
    karat:               '18',
    wagePercent:         '7',
    profitMarginPercent: '5',
  });
  const [calcResult, setCalcResult]   = useState<GoldCalcResult | null>(null);
  const [calcBusy, setCalcBusy]       = useState(false);
  const [calcError, setCalcError]     = useState('');

  const refresh = () => {
    goldService.getCurrentGoldPrice().then(setCurrent);
    goldService.getGoldPriceHistory(100).then(setHistory);
  };

  useEffect(() => { refresh(); }, []);

  const handleSetManual = async () => {
    const v = Number(manual24);
    if (!v || v <= 0) return;
    setManualBusy(true);
    try {
      await adminPost('/v1/internal/gold-price/manual', { pricePerGram24k: v });
      setManual24('');
      refresh();
    } finally {
      setManualBusy(false);
    }
  };

  const handleForceApi = async () => {
    setApiBusy(true);
    try {
      await adminPost('/v1/internal/gold-price/refresh', {});
      refresh();
    } finally {
      setApiBusy(false);
    }
  };

  const handleCalculate = async () => {
    setCalcError('');
    setCalcBusy(true);
    try {
      const result = await goldService.calculateGoldPrice({
        goldWeight:          Number(calc.goldWeight),
        karat:               Number(calc.karat) as 18 | 21 | 22 | 24,
        wagePercent:         Number(calc.wagePercent),
        profitMarginPercent: Number(calc.profitMarginPercent),
      });
      setCalcResult(result);
    } catch {
      setCalcError('محاسبه ممکن نشد. مطمئن شوید قیمت طلا در سیستم ثبت است.');
    } finally {
      setCalcBusy(false);
    }
  };

  return (
    <div className="space-y-6">

      {/* ── قیمت‌های فعلی ──────────────────────────────── */}
      <div className="grid gap-4 lg:grid-cols-2">
        <AdminCard title="قیمت لحظه‌ای طلا">
          {current ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                  current.source === 'API'
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-amber-100 text-amber-700'
                }`}>
                  {current.source === 'API' ? 'RateBox API' : 'دستی'}
                </span>
                <span className="text-xs text-slate-400">{formatDateTime(current.updatedAt)}</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {KARATS.map((k) => (
                  <div
                    key={k.key}
                    className={`rounded-lg p-3 ${
                      k.value === 18
                        ? 'border-2 border-indigo-500 bg-indigo-50'
                        : 'bg-slate-50'
                    }`}
                  >
                    <p className="text-xs text-slate-500">{k.label}</p>
                    <p className="mt-0.5 font-bold text-slate-800">
                      {formatPrice(current[k.key] as number)}
                      <span className="text-xs font-normal text-slate-400"> /گرم</span>
                    </p>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={handleForceApi}
                disabled={apiBusy}
                className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white disabled:opacity-50"
              >
                {apiBusy ? 'در حال دریافت…' : 'به‌روزرسانی از RateBox API'}
              </button>
            </div>
          ) : (
            <p className="text-sm text-slate-400">در حال بارگذاری…</p>
          )}
        </AdminCard>

        <AdminCard title="ثبت قیمت دستی (۲۴ عیار)">
          <p className="mb-3 text-xs text-slate-500">
            قیمت ۱۸، ۲۱ و ۲۲ عیار به نسبت از ۲۴ عیار محاسبه می‌شوند.
          </p>
          <input
            className="w-full rounded border px-3 py-2 text-sm"
            placeholder="قیمت گرم ۲۴ عیار (ریال) — مثال: 3200000"
            value={manual24}
            onChange={(e) => setManual24(e.target.value)}
            dir="ltr"
            type="number"
            min="1"
          />
          {manual24 && Number(manual24) > 0 && (
            <div className="mt-2 grid grid-cols-2 gap-1 rounded-lg bg-slate-50 p-2 text-xs text-slate-600">
              <span>۱۸ عیار: {formatPrice(Math.round(Number(manual24) * 18 / 24))}</span>
              <span>۲۱ عیار: {formatPrice(Math.round(Number(manual24) * 21 / 24))}</span>
              <span>۲۲ عیار: {formatPrice(Math.round(Number(manual24) * 22 / 24))}</span>
              <span>۲۴ عیار: {formatPrice(Number(manual24))}</span>
            </div>
          )}
          <button
            type="button"
            onClick={handleSetManual}
            disabled={manualBusy || !manual24}
            className="mt-3 w-full rounded-lg border border-indigo-600 px-4 py-2 text-sm text-indigo-600 disabled:opacity-50"
          >
            {manualBusy ? 'در حال ذخیره…' : 'ذخیره قیمت دستی'}
          </button>
        </AdminCard>
      </div>

      {/* ── نمودار ──────────────────────────────────────── */}
      <AdminCard title="نمودار تغییرات قیمت (۱۰۰ رکورد اخیر)">
        <GoldPriceChart data={history} />
      </AdminCard>

      {/* ── ماشین‌حساب ─────────────────────────────────── */}
      <AdminCard title="ماشین‌حساب قیمت محصول">
        <p className="mb-4 text-xs text-slate-500">
          فرمول: <span dir="ltr" className="font-mono">قیمت نهایی = (وزن × قیمت/گرم) × (1 + اجرت%) × (1 + سود%)</span>
        </p>

        <div className="grid gap-3 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs text-slate-500">وزن طلا (گرم)</label>
            <input
              className="w-full rounded border px-3 py-2 text-sm"
              placeholder="مثال: 3.2"
              value={calc.goldWeight}
              onChange={(e) => setCalc({ ...calc, goldWeight: e.target.value })}
              type="number"
              min="0.001"
              step="0.1"
              dir="ltr"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-500">عیار</label>
            <select
              className="w-full rounded border px-3 py-2 text-sm"
              value={calc.karat}
              onChange={(e) => setCalc({ ...calc, karat: e.target.value })}
            >
              {[18, 21, 22, 24].map((k) => (
                <option key={k} value={k}>{k} عیار</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-500">اجرت (%)</label>
            <input
              className="w-full rounded border px-3 py-2 text-sm"
              placeholder="مثال: 7"
              value={calc.wagePercent}
              onChange={(e) => setCalc({ ...calc, wagePercent: e.target.value })}
              type="number"
              min="0"
              dir="ltr"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-500">سود فروشنده (%)</label>
            <input
              className="w-full rounded border px-3 py-2 text-sm"
              placeholder="مثال: 5"
              value={calc.profitMarginPercent}
              onChange={(e) => setCalc({ ...calc, profitMarginPercent: e.target.value })}
              type="number"
              min="0"
              dir="ltr"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={handleCalculate}
          disabled={calcBusy}
          className="mt-4 rounded-lg bg-indigo-600 px-6 py-2 text-sm text-white disabled:opacity-50"
        >
          {calcBusy ? 'در حال محاسبه…' : 'محاسبه قیمت'}
        </button>

        {calcError && (
          <p className="mt-3 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">{calcError}</p>
        )}

        {calcResult && (
          <div className="mt-4 rounded-xl border border-indigo-200 bg-indigo-50 p-4">
            <div className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
              <div className="rounded-lg bg-white p-3 text-center shadow-sm">
                <p className="text-xs text-slate-500">ارزش طلا</p>
                <p className="mt-1 font-semibold text-slate-800">{formatPrice(calcResult.goldCost)}</p>
              </div>
              <div className="rounded-lg bg-white p-3 text-center shadow-sm">
                <p className="text-xs text-slate-500">اجرت</p>
                <p className="mt-1 font-semibold text-slate-800">{formatPrice(calcResult.wageCost)}</p>
              </div>
              <div className="rounded-lg bg-white p-3 text-center shadow-sm">
                <p className="text-xs text-slate-500">هزینه پایه</p>
                <p className="mt-1 font-semibold text-slate-800">{formatPrice(calcResult.totalCost)}</p>
              </div>
              <div className="rounded-lg bg-indigo-600 p-3 text-center shadow-sm">
                <p className="text-xs text-indigo-200">قیمت نهایی</p>
                <p className="mt-1 font-bold text-white">{formatPrice(calcResult.finalPrice)}</p>
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-500">
              قیمت پایه: {formatPrice(calcResult.basedOnPrice.pricePerGram)} /گرم ·
              منبع: {calcResult.basedOnPrice.source} ·
              {formatDateTime(calcResult.basedOnPrice.updatedAt)}
            </p>
          </div>
        )}
      </AdminCard>
    </div>
  );
}
