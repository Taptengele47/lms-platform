import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { adminApi } from '../../api/extras.api';
import Button from '../../components/ui/Button';

export default function AdminInstructorApplications() {
  const queryClient = useQueryClient();

  const { data: applications, isLoading } = useQuery({
    queryKey: ['admin-instructor-applications'],
    queryFn: () => adminApi.listInstructorApplications().then((r) => r.data.data),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['admin-instructor-applications'] });
  const approve = useMutation({ mutationFn: (id) => adminApi.approveInstructor(id), onSuccess: invalidate });
  const reject = useMutation({ mutationFn: (id) => adminApi.rejectInstructor(id), onSuccess: invalidate });

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-ink-900">Instructor applications</h1>

      {isLoading && <p className="mt-6 text-sm text-ink-500">Loading…</p>}
      {!isLoading && applications?.length === 0 && (
        <div className="mt-6 rounded-xl2 border border-dashed border-chalk-300 p-8 text-center text-sm text-ink-500">
          No pending applications right now.
        </div>
      )}

      <div className="mt-6 space-y-4">
        {applications?.map((u) => (
          <div key={u.id} className="rounded-xl2 border border-chalk-200 bg-white p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-medium text-ink-900">{u.firstName} {u.lastName}</p>
                <p className="text-xs text-ink-500">{u.email}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button onClick={() => approve.mutate(u.id)} disabled={approve.isPending}>
                  Approve
                </Button>
                <Button variant="secondary" onClick={() => reject.mutate(u.id)} disabled={reject.isPending}>
                  Reject
                </Button>
              </div>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm text-ink-700">{u.instructorApplication}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
