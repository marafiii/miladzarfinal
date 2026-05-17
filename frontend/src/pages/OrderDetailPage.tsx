import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import {
  formatPrice,
  formatDateTime,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_COLORS,
} from '../lib/format';
import { getOrderById } from '../services/order.service';
import type { OrderItem } from '../types';

export function OrderDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();

  const order = useMemo(
    () => (id ? getOrderById(id, user?.id) : undefined),
    [id, user?.id],
  );

  const items = order?.items ?? [];
  const itemsSubtotal = items.reduce(
    (sum: number, item: OrderItem) => sum + item.unitPrice * item.quantity,
    0,
  );

  if (!id) {
    return (
      <Card>
        <p>شناسه سفارش نامعتبر است.</p>
        <Link to="/orders" className="text-gold-600 hover:underline">
          بازگشت به لیست سفارش‌ها
        </Link>
      </Card>
    );
  }

  if (!order) {
    return (
      <Card>
        <p>سفارش یافت نشد.</p>
        <Link to="/orders" className="text-gold-600 hover:underline">
          بازگشت به لیست سفارش‌ها
        </Link>
      </Card>
    );
  }

  const statusLabel = ORDER_STATUS_LABELS[order.status] ?? order.status;
  const statusColor = ORDER_STATUS_COLORS[order.status] ?? 'default';

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link to="/orders" className="text-sm text-gold-600 hover:underline">
        ← بازگشت به سفارش‌ها
      </Link>
      <Card title={`سفارش ${order.orderNumber}`}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <Badge color={statusColor}>{statusLabel}</Badge>
          <span className="text-sm text-ink-500">{formatDateTime(order.createdAt)}</span>
        </div>

        <ul className="space-y-3 border-t border-gold-100 pt-4">
          {items.length > 0 ? (
            items.map((item) => (
              <li key={item.productId} className="flex justify-between gap-4 text-sm">
                <span>
                  {item.name} × {item.quantity}
                </span>
                <span className="shrink-0">{formatPrice(item.unitPrice * item.quantity)}</span>
              </li>
            ))
          ) : (
            <li className="text-sm text-ink-400">
              {order.itemCount > 0
                ? `${order.itemCount} قلم — جزئیات آیتم در دسترس نیست`
                : 'آیتمی ثبت نشده'}
            </li>
          )}
        </ul>

        <div className="mt-4 space-y-1 border-t border-gold-100 pt-4 text-sm">
          {items.length > 0 && (
            <p className="flex justify-between text-ink-500">
              <span>جمع اقلام</span>
              <span>{formatPrice(itemsSubtotal)}</span>
            </p>
          )}
          {order.discountAmount > 0 && (
            <p className="flex justify-between text-emerald-600">
              <span>تخفیف</span>
              <span>−{formatPrice(order.discountAmount)}</span>
            </p>
          )}
          <p className="flex justify-between text-lg font-bold text-ink-900">
            <span>مبلغ نهایی</span>
            <span>{formatPrice(order.totalAmount)}</span>
          </p>
        </div>
      </Card>
    </div>
  );
}
