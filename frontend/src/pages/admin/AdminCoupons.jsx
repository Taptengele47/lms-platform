import { useState } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { adminApi } from '../../api/extras.api';
import Button from '../../components/ui/Button';

const emptyForm = { code: '', type: 'PERCENTAGE', value: 10, expiresAt: '' };

export default function AdminCoupons() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');

  const { data: coupons, isLoading } = useQuery({
    queryKey: ['admin-coupons'],
    queryFn: () => adminApi.listCoupons().then((r) => r.data.data),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['admin-coupons'] });

  const create = useMutation({
    mutationFn: () => adminApi.createCoupon({ ...form, value: Number(form.value) }),
    onSuccess: () => {
      setForm(emptyForm);
      setError('');
      invalidate();
    },
    onError: (err) => setError(err.response?.data?.message || 'Could not create coupon.'),
  });

  const deactivate = useMutation({ mutationFn: (id) => adminApi.deactivateCoupon(id), onSuccess: invalidate });

  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-3xl font-semibold text-ink-900">Coupons</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          create.mutate();
        }}
        className="mt-6 flex flex-wrap items-end gap-3 rounded-xl2 border border-chalk-200 bg-white p-4"
      >
        {error && <p className="w-full text-sm text-red-600">{error}</p>}
        <label className="flex flex-col gap-1 text-sm">
          Code
          <input
            required
            value={form.code}
            onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
            className="rounded-lg border border-chalk-300 px-3 py-2 uppercase outline-none focus:border-forest-500"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Type
          <select
            value={form.type}
            onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
            className="rounded-lg border border-chalk-300 px-3 py-2 outline-none focus:border-forest-500"
          >
            <option value="PERCENTAGE">Percentage</option>
            <option value="FIXED">Fixed amount</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Value
          <input
            type="number"
            min="0"
            value={form.value}
            onChange={(e) => setForm((f) => ({ ...f, value: e.target.value }))}
            className="w-24 rounded-lg border border-chalk-300 px-3 py-2 outline-none focus:border-forest-500"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Expires
          <input
            type="date"
            value={form.expiresAt}
            onChange={(e) => setForm((f) => ({ ...f, expiresAt: e.target.value }))}
            className="rounded-lg border border-chalk-300 px-3 py-2 outline-none focus:border-forest-500"
          />
        </label>
        <Button type="submit" disabled={create.isPending}>Create coupon</Button>
      </form>

      <div className="mt-6 overflow-hidden rounded-xl2 border border-chalk-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-chalk-100 text-left text-xs uppercase text-ink-500">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Value</th>
              <th className="px-4 py-3">Redeemed</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-chalk-200">
            {isLoading && (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-ink-500">Loading…</td></tr>
            )}
            {coupons?.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3 font-mono">{c.code}</td>
                <td className="px-4 py-3">{c.type === 'PERCENTAGE' ? `${c.value}%` : `$${c.value}`}</td>
                <td className="px-4 py-3">{c.timesRedeemed}{c.maxRedemptions ? ` / ${c.maxRedemptions}` : ''}</td>
                <td className="px-4 py-3">{c.isActive ? 'Active' : 'Inactive'}</td>
                <td className="px-4 py-3">
                  {c.isActive && (
                    <button onClick={() => deactivate.mutate(c.id)} className="text-red-600 hover:underline">
                      Deactivate
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
