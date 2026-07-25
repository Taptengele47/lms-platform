import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { coursesApi } from '../../api/courses.api';
import Button from '../../components/ui/Button';

const statusStyles = {
  PUBLISHED: 'bg-forest-500/10 text-forest-600',
  DRAFT: 'bg-ink-500/10 text-ink-500',
  PENDING_APPROVAL: 'bg-marigold-500/10 text-marigold-600',
  UNPUBLISHED: 'bg-red-500/10 text-red-600',
  ARCHIVED: 'bg-ink-500/10 text-ink-500',
};

const statusHelp = {
  DRAFT: "Not submitted yet - keep editing, then it's visible to admins once you'd like it reviewed.",
  PENDING_APPROVAL: 'Waiting on an admin to review and publish it.',
  PUBLISHED: 'Live in the public catalog.',
  UNPUBLISHED: 'An admin took this down from the catalog.',
  ARCHIVED: 'Archived.',
};

export default function InstructorDashboard() {
  const { data: courses, isLoading } = useQuery({
    queryKey: ['my-teaching-courses'],
    queryFn: () => coursesApi.mine().then((r) => r.data.data),
  });

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink-900">Teaching</h1>
          <p className="mt-1 text-sm text-ink-500">
            Courses you've created. An administrator publishes them once reviewed.
          </p>
        </div>
        <Link to="/instructor/courses/new">
          <Button>
            <Plus className="h-4 w-4" /> New course
          </Button>
        </Link>
      </div>

      {isLoading && <p className="mt-8 text-sm text-ink-500">Loading…</p>}

      {!isLoading && courses?.length === 0 && (
        <div className="mt-8 rounded-xl2 border border-dashed border-chalk-300 p-10 text-center text-sm text-ink-500">
          You haven't created a course yet.
          <div className="mt-4">
            <Link to="/instructor/courses/new">
              <Button>Create your first course</Button>
            </Link>
          </div>
        </div>
      )}

      <div className="mt-6 grid gap-4">
        {courses?.map((course) => (
          <Link
            key={course.id}
            to={`/instructor/courses/${course.id}/edit`}
            className="flex items-center gap-4 rounded-xl2 border border-chalk-200 bg-white p-4 hover:border-forest-400"
          >
            <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-lg bg-chalk-200 font-display text-lg text-ink-500">
              {course.title[0]}
            </div>
            <div className="flex-1">
              <p className="font-medium text-ink-900">{course.title}</p>
              <p className="text-xs text-ink-500">{course.category?.name}</p>
            </div>
            <div className="text-right">
              <span className={`rounded-full px-2 py-1 text-xs font-medium ${statusStyles[course.status] || ''}`}>
                {course.status.replace('_', ' ')}
              </span>
              <p className="mt-1 max-w-[220px] text-xs text-ink-500">{statusHelp[course.status]}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
