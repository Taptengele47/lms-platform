import { useState } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { categoriesApi } from '../../api/courses.api';
import api from '../../api/axiosInstance';
import Button from '../../components/ui/Button';

// Small inline extension - category write endpoints aren't in courses.api.js
// since that file focuses on public reads; kept here to avoid over-fragmenting.
const categoryAdminApi = {
  create: (payload) => api.post('/categories', payload),
  update: (id, payload) => api.put(`/categories/${id}`, payload),
  remove: (id) => api.delete(`/categories/${id}`),
};

export default function AdminCategories() {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');

  const { data: categories, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.list().then((r) => r.data.data),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['categories'] });

  const create = useMutation({
    mutationFn: () => categoryAdminApi.create({ name }),
    onSuccess: () => {
      setName('');
      invalidate();
    },
  });

  const remove = useMutation({ mutationFn: (id) => categoryAdminApi.remove(id), onSuccess: invalidate });

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-3xl font-semibold text-ink-900">Categories</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) create.mutate();
        }}
        className="mt-6 flex gap-2"
      >
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New category name"
          className="flex-1 rounded-lg border border-chalk-300 px-3 py-2 text-sm outline-none focus:border-forest-500"
        />
        <Button type="submit" disabled={create.isPending}>Add</Button>
      </form>

      <div className="mt-6 divide-y divide-chalk-200 rounded-xl2 border border-chalk-200 bg-white">
        {isLoading && <p className="p-4 text-sm text-ink-500">Loading…</p>}
        {categories?.map((c) => (
          <div key={c.id} className="flex items-center justify-between px-4 py-3">
            <div>
              <p className="text-sm font-medium text-ink-900">{c.name}</p>
              <p className="text-xs text-ink-500">{c._count?.courses || 0} courses</p>
            </div>
            <button onClick={() => remove.mutate(c.id)} className="text-ink-500 hover:text-red-600">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
