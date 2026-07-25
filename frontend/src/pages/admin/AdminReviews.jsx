import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Star, Pin, Trash2 } from 'lucide-react';
import { adminApi, reviewsApi } from '../../api/extras.api';
import api from '../../api/axiosInstance';

// Pin toggling isn't in reviewsApi (learner-facing) since it's admin-only.
const togglePinApi = (id) => api.patch(`/reviews/${id}/pin`);

export default function AdminReviews() {
  const queryClient = useQueryClient();

  const { data: reviews, isLoading } = useQuery({
    queryKey: ['admin-reviews'],
    queryFn: () => adminApi.listAllReviews().then((r) => r.data.data),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['admin-reviews'] });
  const togglePin = useMutation({ mutationFn: (id) => togglePinApi(id), onSuccess: invalidate });
  const remove = useMutation({ mutationFn: (id) => reviewsApi.remove(id), onSuccess: invalidate });

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-ink-900">Reviews</h1>
      <p className="mt-1 text-sm text-ink-500">
        {reviews?.length ?? 0} review{reviews?.length === 1 ? '' : 's'} across all courses.
      </p>

      {isLoading && <p className="mt-6 text-sm text-ink-500">Loading…</p>}

      <div className="mt-6 space-y-3">
        {reviews?.map((r) => (
          <div key={r.id} className="rounded-xl2 border border-chalk-200 bg-white p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <Link to={`/courses/${r.course.id}`} className="font-medium text-ink-900 hover:text-forest-600">
                  {r.course.title}
                </Link>
                <p className="text-xs text-ink-500">
                  {r.user.firstName} {r.user.lastName} &middot; {new Date(r.createdAt).toLocaleDateString()}
                </p>
                <div className="mt-1 flex text-marigold-500">
                  {Array.from({ length: r.rating }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                {r.comment && <p className="mt-2 text-sm text-ink-700">{r.comment}</p>}
              </div>
              <div className="flex shrink-0 gap-3">
                <button
                  onClick={() => togglePin.mutate(r.id)}
                  className={r.isPinned ? 'text-forest-600' : 'text-ink-500 hover:text-forest-600'}
                  title={r.isPinned ? 'Unpin' : 'Pin as featured'}
                >
                  <Pin className="h-4 w-4" />
                </button>
                <button
                  onClick={() => window.confirm('Delete this review?') && remove.mutate(r.id)}
                  className="text-ink-500 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
        {!isLoading && reviews?.length === 0 && (
          <div className="rounded-xl2 border border-dashed border-chalk-300 p-8 text-center text-sm text-ink-500">
            No reviews yet.
          </div>
        )}
      </div>
    </div>
  );
}
