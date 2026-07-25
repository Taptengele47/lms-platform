import { useState } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { adminApi } from '../../api/extras.api';

export default function AdminLearners() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');

  const { data: users, isLoading } = useQuery({
    queryKey: ['admin-users', search],
    queryFn: () => adminApi.listUsers({ search: search || undefined }).then((r) => r.data.data),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['admin-users'] });
  const suspend = useMutation({ mutationFn: (id) => adminApi.suspendUser(id), onSuccess: invalidate });
  const activate = useMutation({ mutationFn: (id) => adminApi.activateUser(id), onSuccess: invalidate });

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-ink-900">Learners</h1>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by name or email…"
        className="mt-4 w-full max-w-sm rounded-lg border border-chalk-300 px-3 py-2 text-sm outline-none focus:border-forest-500"
      />

      <div className="mt-6 overflow-hidden rounded-xl2 border border-chalk-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-chalk-100 text-left text-xs uppercase text-ink-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Enrollments</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-chalk-200">
            {isLoading && (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-ink-500">Loading…</td></tr>
            )}
            {users?.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3 font-medium text-ink-900">{u.firstName} {u.lastName}</td>
                <td className="px-4 py-3 text-ink-500">{u.email}</td>
                <td className="px-4 py-3">{u.role}</td>
                <td className="px-4 py-3">{u.status}</td>
                <td className="px-4 py-3">{u._count?.enrollments ?? 0}</td>
                <td className="px-4 py-3">
                  {u.status === 'SUSPENDED' ? (
                    <button onClick={() => activate.mutate(u.id)} className="text-forest-600 hover:underline">
                      Activate
                    </button>
                  ) : (
                    <button onClick={() => suspend.mutate(u.id)} className="text-red-600 hover:underline">
                      Suspend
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
