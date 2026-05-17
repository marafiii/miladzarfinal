import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { formatPrice, formatDate, ORDER_STATUS_LABELS } from '../lib/format';
import { getOrders } from '../services/order.service';

const statusColor: Record<string, 'default' | 'warning' | 'info' | 'success' | 'danger'> = {
  PENDING: 'warning',
  PROCESSING: 'info',
  SHIPPED: 'info',
  DELIVERED: 'success',
  CANCELLED: 'danger',
};

export function OrdersPage() {
  const { user } = useAuth();
  const orders = getOrders(user?.id);

  return (
    <Card title={`سفارش‌ها (${orders.length})`}>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gold-100 text-ink-500">
              <th className="py-3 text-right font-medium">شماره</th>
              <th className="py-3 text-right font-medium">تاریخ</th>
              <th className="py-3 text-right font-medium">مبلغ</th>
              <th className="py-3 text-right font-medium">تخفیف</th>
              <th className="py-3 text-right font-medium">وضعیت</th>
              <th className="py-3" />
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-b border-gold-50 hover:bg-gold-50/50">
                <td className="py-3 font-mono text-xs">{o.orderNumber}</td>
                <td className="py-3">{formatDate(o.createdAt)}</td>
                <td className="py-3 font-medium">{formatPrice(o.totalAmount)}</td>
                <td className="py-3 text-emerald-600">
                  {o.discountAmount > 0 ? formatPrice(o.discountAmount) : '—'}
                </td>
                <td className="py-3">
                  <Badge color={statusColor[o.status]}>{ORDER_STATUS_LABELS[o.status]}</Badge>
                </td>
                <td className="py-3">
                  <Link to={`/orders/${o.id}`} className="text-gold-600 hover:underline">
                    جزئیات
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
