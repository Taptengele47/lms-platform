import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { Bell, Check } from 'lucide-react';
import { notificationsApi } from '../../api/extras.api';
import Button from '../../components/ui/Button';

export default function Notifications() {
  const queryClient = useQueryClient();

  const { data: notifications, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationsApi.list().then((r) => r.data.data),
  });

  const markAllRead = useMutation({
    mutationFn: () => notificationsApi.markAllRead(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const markRead = useMutation({
    mutationFn: (id) => notificationsApi.markRead(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-semibold text-ink-900">Notifications</h1>
        {notifications?.some((n) => !n.isRead) && (
          <Button variant="secondary" onClick={() => markAllRead.mutate()}>
            Mark all read
          </Button>
        )}
      </div>

      {isLoading && <p className="mt-6 text-sm text-ink-500">Loading…</p>}
      {!isLoading && notifications?.length === 0 && (
        <div className="mt-6 rounded-xl2 border border-dashed border-chalk-300 p-8 text-center text-sm text-ink-500">
          Nothing here yet. You'll hear about purchases, new courses, and certificates as they happen.
        </div>
      )}

      <div className="mt-6 space-y-2">
        {notifications?.map((n) => (
          <div
            key={n.id}
            className={`flex items-start gap-3 rounded-xl2 border p-4 ${
              n.isRead ? 'border-chalk-200 bg-white' : 'border-forest-400 bg-forest-400/5'
            }`}
          >
            <Bell className="mt-0.5 h-4 w-4 shrink-0 text-forest-500" />
            <div className="flex-1">
              <p className="text-sm font-medium text-ink-900">{n.title}</p>
              <p className="text-sm text-ink-500">{n.message}</p>
              <p className="mt-1 font-mono text-xs text-ink-500">
                {new Date(n.createdAt).toLocaleString()}
              </p>
            </div>
            {!n.isRead && (
              <button onClick={() => markRead.mutate(n.id)} aria-label="Mark read" className="text-ink-500 hover:text-forest-600">
                <Check className="h-4 w-4" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
