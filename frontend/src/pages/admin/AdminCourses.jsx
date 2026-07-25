import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { coursesApi } from '../../api/courses.api';
import { adminApi } from '../../api/extras.api';
import Button from '../../components/ui/Button';

const statusStyles = {
  PUBLISHED: 'bg-forest-500/10 text-forest-600',
  DRAFT: 'bg-ink-500/10 text-ink-500',
  PENDING_APPROVAL: 'bg-marigold-500/10 text-marigold-600',
  UNPUBLISHED: 'bg-red-500/10 text-red-600',
  ARCHIVED: 'bg-ink-500/10 text-ink-500',
};

export default function AdminCourses() {
  const queryClient = useQueryClient();

  // Admin sees every status via the dedicated /admin/courses endpoint -
  // the public /courses endpoint always filters to PUBLISHED only.
  const { data: courses, isLoading } = useQuery({
    queryKey: ['admin-courses'],
    queryFn: () => adminApi.listAllCourses().then((r) => r.data.data),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['admin-courses'] });

  const publish = useMutation({ mutationFn: (id) => coursesApi.publish(id), onSuccess: invalidate });
  const unpublish = useMutation({ mutationFn: (id) => coursesApi.unpublish(id), onSuccess: invalidate });
  const remove = useMutation({ mutationFn: (id) => coursesApi.remove(id), onSuccess: invalidate });

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-semibold text-ink-900">Courses</h1>
        <Link to="/admin/courses/new">
          <Button>
            <Plus className="h-4 w-4" /> New course
          </Button>
        </Link>
      </div>

      <div className="mt-6 overflow-hidden rounded-xl2 border border-chalk-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-chalk-100 text-left text-xs uppercase text-ink-500">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Students</th>
              <th className="px-4 py-3">Reviews</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-chalk-200">
            {isLoading && (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-ink-500">Loading…</td>
              </tr>
            )}
            {courses?.map((course) => (
              <tr key={course.id}>
                <td className="px-4 py-3">
                  <Link to={`/admin/courses/${course.id}/edit`} className="font-medium text-ink-900 hover:text-forest-600">
                    {course.title}
                  </Link>
                </td>
                <td className="px-4 py-3 text-ink-500">{course.category?.name}</td>
                <td className="px-4 py-3 font-mono">
                  {course.currency} {Number(course.price).toFixed(2)}
                </td>
                <td className="px-4 py-3">{course._count?.enrollments ?? 0}</td>
                <td className="px-4 py-3">{course._count?.reviews ?? 0}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-1 text-xs font-medium ${statusStyles[course.status] || ''}`}>
                    {course.status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-3">
                    {course.status === 'PUBLISHED' ? (
                      <button onClick={() => unpublish.mutate(course.id)} className="text-ink-500 hover:text-ink-900">
                        Unpublish
                      </button>
                    ) : (
                      <button onClick={() => publish.mutate(course.id)} className="text-forest-600 hover:underline">
                        Publish
                      </button>
                    )}
                    <button
                      onClick={() => window.confirm('Delete this course?') && remove.mutate(course.id)}
                      className="text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
