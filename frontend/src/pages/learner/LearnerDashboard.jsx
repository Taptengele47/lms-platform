import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { enrollmentsApi } from '../../api/courses.api';
import { useAuth } from '../../contexts/AuthContext';

export default function LearnerDashboard() {
  const { user } = useAuth();
  const { data: enrollments, isLoading } = useQuery({
    queryKey: ['my-enrollments'],
    queryFn: () => enrollmentsApi.mine().then((r) => r.data.data),
  });

  const completedCount = enrollments?.filter((e) => e.completed).length || 0;

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-ink-900">
        Welcome back, {user?.firstName}
      </h1>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Enrolled', value: enrollments?.length ?? '—' },
          { label: 'Completed', value: completedCount },
          { label: 'In progress', value: (enrollments?.length || 0) - completedCount },
          { label: 'Certificates', value: completedCount },
        ].map((s) => (
          <div key={s.label} className="rounded-xl2 border border-chalk-200 bg-white p-4">
            <p className="font-mono text-2xl font-semibold text-ink-900">{s.value}</p>
            <p className="text-xs text-ink-500">{s.label}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-10 font-display text-xl font-semibold text-ink-900">My courses</h2>
      <div className="mt-4 grid gap-4">
        {isLoading && <p className="text-sm text-ink-500">Loading…</p>}
        {enrollments?.length === 0 && (
          <div className="rounded-xl2 border border-dashed border-chalk-300 p-8 text-center text-sm text-ink-500">
            You haven't enrolled in any courses yet.{' '}
            <Link to="/courses" className="font-medium text-forest-600 hover:underline">
              Browse the catalog
            </Link>
          </div>
        )}
        {enrollments?.map((e) => (
          <Link
            key={e.id}
            to={`/learn/${e.id}`}
            className="flex items-center gap-4 rounded-xl2 border border-chalk-200 bg-white p-4 hover:border-forest-400"
          >
            <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-lg bg-chalk-200 font-display text-lg text-ink-500">
              {e.course.title[0]}
            </div>
            <div className="flex-1">
              <p className="font-medium text-ink-900">{e.course.title}</p>
              <div className="mt-2 h-1.5 w-full max-w-xs rounded-full bg-chalk-200">
                <div
                  className="h-1.5 rounded-full bg-forest-500"
                  style={{ width: `${e.progressPct}%` }}
                />
              </div>
            </div>
            <span className="font-mono text-sm text-ink-500">{e.progressPct}%</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
