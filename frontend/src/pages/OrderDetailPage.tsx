import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { formatPrice, formatDateTime, ORDER_STATUS_LABELS } from '../lib/format';
import { getOrderById } from '../services/order.service';

export function OrderDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const order = id ? getOrderById(id, user?.id) : undefined;

  if (!order) {
    return (
      <Card>
        <p>سفارش یافت نشد.</p>
        <Link to="/orders" className="text-gold-600">بازگشت</Link>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link to="/orders" className="text-sm text-gold-600 hover:underline">← بازگشت</Link>
      <Card title={`سفارش ${order.orderNumber}`}>
        <div className="mb-4 flex justify-between">
          <Badge>{ORDER_STATUS_LABELS[order.status]}</Badge>
          <span className="text-sm text-ink-500">{formatDateTime(order.createdAt)}</span>
        </div>
        <ul className="space-y-3 border-t border-gold-100 pt-4">
          {order.items?.map((item, i) => (
            <li key={i} className="flex justify-between text-sm">
              <span>{item.name} × {item.quantity}</span>
              <span>{formatPrice(item.unitPrice * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 space-y-1 border-t border-gold-100 pt-4 text-sm">
          {order.discountAmount > 0 && (
            <p className="flex justify-between text-emerald-600">
              <span>تخفیف</span>
              <span>−{formatPrice(order.discountAmount)}</span>
            </p>
          )}
          <p className="flex justify-between text-lg font-bold">
            <span>جمع کل</span>
            <span>{formatPrice(order.totalAmount)}</span>
          </p>
        </div>
      </Card>
    </div>
  );
}
