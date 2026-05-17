import { AdminCard } from '../components/ui/AdminCard';
import { formatPrice, formatDateTime, ORDER_STATUS_LABELS } from '../../lib/format';
import { getAdminOrders } from '../services/admin-mock-data';

export function AdminOrdersPage() {
  const orders = getAdminOrders();

  return (
    <AdminCard title={`سفارش‌ها (${orders.length})`}>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-slate-500">
            <th className="py-2 text-right">شماره</th>
            <th className="py-2 text-right">کاربر</th>
            <th className="py-2 text-right">مبلغ</th>
            <th className="py-2 text-right">وضعیت</th>
            <th className="py-2 text-right">تاریخ</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id} className="border-b">
              <td className="py-3 font-mono text-xs">{o.orderNumber}</td>
              <td className="py-3">{o.userName}</td>
              <td className="py-3 font-medium">{formatPrice(o.totalAmount)}</td>
              <td className="py-3">{ORDER_STATUS_LABELS[o.status] ?? o.status}</td>
              <td className="py-3 text-slate-500">{formatDateTime(o.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-4 text-xs text-slate-400">API سفارشات در بک‌اند — آماده اتصال</p>
    </AdminCard>
  );
}
