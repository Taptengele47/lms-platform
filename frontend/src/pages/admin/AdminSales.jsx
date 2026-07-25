import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../api/extras.api';

export default function AdminSales() {
  const { data: stats } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => adminApi.dashboard().then((r) => r.data.data),
  });

  const { data: orders, isLoading } = useQuery({
    queryKey: ['admin-sales'],
    queryFn: () => adminApi.sales().then((r) => r.data.data),
  });

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-ink-900">Sales</h1>
      <p className="mt-1 text-sm text-ink-500">
        Revenue-over-time and geographic charts are a roadmap item — this
        covers headline totals and a raw order list for now.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Total sales', value: stats?.totalSales ?? '—' },
          { label: 'Learners', value: stats?.totalLearners ?? '—' },
          { label: 'Certificates issued', value: stats?.totalCertificates ?? '—' },
        ].map((s) => (
          <div key={s.label} className="rounded-xl2 border border-chalk-200 bg-white p-4">
            <p className="font-mono text-xl font-semibold text-ink-900">{s.value}</p>
            <p className="text-xs text-ink-500">{s.label}</p>
          </div>
        ))}
        {stats?.revenueByCurrency?.map((r) => (
          <div key={r.currency} className="rounded-xl2 border border-chalk-200 bg-white p-4">
            <p className="font-mono text-xl font-semibold text-ink-900">
              {r.currency} {Number(r.total).toFixed(2)}
            </p>
            <p className="text-xs text-ink-500">Revenue ({r.orders} orders)</p>
          </div>
        ))}
      </div>

      <div className="mt-8 overflow-hidden rounded-xl2 border border-chalk-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-chalk-100 text-left text-xs uppercase text-ink-500">
            <tr>
              <th className="px-4 py-3">Invoice</th>
              <th className="px-4 py-3">Learner</th>
              <th className="px-4 py-3">Courses</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-chalk-200">
            {isLoading && (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-ink-500">Loading…</td></tr>
            )}
            {orders?.map((o) => (
              <tr key={o.id}>
                <td className="px-4 py-3 font-mono text-xs">{o.invoiceNumber}</td>
                <td className="px-4 py-3">{o.user.firstName} {o.user.lastName}</td>
                <td className="px-4 py-3">{o.items.map((i) => i.course.title).join(', ')}</td>
                <td className="px-4 py-3 font-mono">{o.currency} {Number(o.total).toFixed(2)}</td>
                <td className="px-4 py-3">{o.status}</td>
                <td className="px-4 py-3 text-ink-500">{new Date(o.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
