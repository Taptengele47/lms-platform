import { useQuery } from '@tanstack/react-query';
import { paymentsApi } from '../../api/courses.api';

const statusStyles = {
  PAID: 'bg-forest-500/10 text-forest-600',
  PENDING: 'bg-marigold-500/10 text-marigold-600',
  FAILED: 'bg-red-500/10 text-red-600',
  REFUNDED: 'bg-ink-500/10 text-ink-500',
  CANCELLED: 'bg-ink-500/10 text-ink-500',
};

export default function PaymentHistory() {
  const { data: orders, isLoading } = useQuery({
    queryKey: ['payment-history'],
    queryFn: () => paymentsApi.history().then((r) => r.data.data),
  });

  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-3xl font-semibold text-ink-900">Payment history</h1>

      {isLoading && <p className="mt-6 text-sm text-ink-500">Loading…</p>}
      {!isLoading && orders?.length === 0 && (
        <p className="mt-6 text-sm text-ink-500">You haven't made any purchases yet.</p>
      )}

      <div className="mt-6 overflow-hidden rounded-xl2 border border-chalk-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-chalk-100 text-left text-xs uppercase text-ink-500">
            <tr>
              <th className="px-4 py-3">Invoice</th>
              <th className="px-4 py-3">Courses</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-chalk-200">
            {orders?.map((order) => (
              <tr key={order.id}>
                <td className="px-4 py-3 font-mono text-xs">{order.invoiceNumber}</td>
                <td className="px-4 py-3">{order.items.map((i) => i.course.title).join(', ')}</td>
                <td className="px-4 py-3 font-mono">
                  {order.currency} {Number(order.total).toFixed(2)}
                </td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-1 text-xs font-medium ${statusStyles[order.status] || ''}`}>
                    {order.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-ink-500">
                  {new Date(order.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
