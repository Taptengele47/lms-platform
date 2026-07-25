import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { coursesApi, categoriesApi } from '../api/courses.api';
import CourseCard from '../components/course/CourseCard';

const sortOptions = [
  { value: 'popular', label: 'Most popular' },
  { value: 'rating', label: 'Highest rated' },
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Lowest price' },
  { value: 'price_desc', label: 'Highest price' },
];

export default function CourseCatalog() {
  const [params, setParams] = useSearchParams();
  const search = params.get('search') || '';
  const category = params.get('category') || '';
  const level = params.get('level') || '';
  const sort = params.get('sort') || 'popular';
  const page = Number(params.get('page') || 1);

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.list().then((r) => r.data.data),
  });

  const { data, isLoading } = useQuery({
    queryKey: ['courses', { search, category, level, sort, page }],
    queryFn: () =>
      coursesApi
        .list({ search, category, level, sort, page, limit: 12 })
        .then((r) => r.data),
  });

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    next.set('page', '1');
    setParams(next);
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <h1 className="font-display text-3xl font-semibold text-ink-900">Browse courses</h1>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <select
          value={category}
          onChange={(e) => update('category', e.target.value)}
          className="rounded-lg border border-chalk-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">All categories</option>
          {(categories || []).map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={level}
          onChange={(e) => update('level', e.target.value)}
          className="rounded-lg border border-chalk-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">All levels</option>
          <option value="BEGINNER">Beginner</option>
          <option value="INTERMEDIATE">Intermediate</option>
          <option value="ADVANCED">Advanced</option>
        </select>

        <select
          value={sort}
          onChange={(e) => update('sort', e.target.value)}
          className="ml-auto rounded-lg border border-chalk-300 bg-white px-3 py-2 text-sm"
        >
          {sortOptions.map((o) => (
            <option key={o.value} value={o.value}>
              Sort: {o.label}
            </option>
          ))}
        </select>
      </div>

      {search && (
        <p className="mt-4 text-sm text-ink-500">
          Showing results for <span className="font-medium text-ink-900">"{search}"</span>
        </p>
      )}

      <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading && <p className="col-span-full text-sm text-ink-500">Loading courses…</p>}
        {!isLoading && data?.data?.length === 0 && (
          <p className="col-span-full text-sm text-ink-500">
            No courses match these filters yet. Try widening your search.
          </p>
        )}
        {data?.data?.map((course) => (
          <CourseCard key={course.id} course={course} />
        ))}
      </div>

      {data?.meta?.totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-2">
          {Array.from({ length: data.meta.totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => update('page', String(p))}
              className={`h-8 w-8 rounded-full text-sm ${
                p === page ? 'bg-forest-500 text-white' : 'text-ink-700 hover:bg-chalk-200'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
