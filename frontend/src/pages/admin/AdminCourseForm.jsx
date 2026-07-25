import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { coursesApi, categoriesApi } from '../../api/courses.api';
import { useAuth } from '../../contexts/AuthContext';
import CourseCurriculumEditor from '../../components/course/CourseCurriculumEditor';
import QuizEditor from '../../components/course/QuizEditor';
import Button from '../../components/ui/Button';

const emptyForm = {
  title: '',
  subtitle: '',
  description: '',
  categoryId: '',
  price: 0,
  discountPrice: '',
  currency: 'USD',
  level: 'ALL_LEVELS',
  language: 'English',
  learningObjectives: '',
  requirements: '',
};

export default function AdminCourseForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.list().then((r) => r.data.data),
  });

  const { data: existing } = useQuery({
    queryKey: ['course', id],
    queryFn: () => coursesApi.getById(id).then((r) => r.data.data),
    enabled: isEdit,
  });

  useEffect(() => {
    if (existing) {
      setForm({
        title: existing.title,
        subtitle: existing.subtitle || '',
        description: existing.description,
        categoryId: existing.categoryId,
        price: existing.price,
        discountPrice: existing.discountPrice || '',
        currency: existing.currency,
        level: existing.level,
        language: existing.language,
        learningObjectives: (existing.learningObjectives || []).join('\n'),
        requirements: (existing.requirements || []).join('\n'),
      });
    }
  }, [existing]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        discountPrice: form.discountPrice ? Number(form.discountPrice) : undefined,
        learningObjectives: form.learningObjectives.split('\n').map((s) => s.trim()).filter(Boolean),
        requirements: form.requirements.split('\n').map((s) => s.trim()).filter(Boolean),
      };
      if (isEdit) {
        await coursesApi.update(id, payload);
      } else {
        await coursesApi.create(payload);
      }
      navigate(user.role === 'ADMIN' ? '/admin/courses' : '/instructor');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save course.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-3xl font-semibold text-ink-900">
        {isEdit ? 'Edit course' : 'New course'}
      </h1>
      <p className="mt-1 text-sm text-ink-500">
        Set the course details, save, then use the Curriculum section below to
        add sections and lessons. Lesson video/audio/PDF content is a URL for
        now, not a file upload - direct file uploads are still a roadmap item.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

        <label className="flex flex-col gap-1 text-sm">
          Title
          <input
            required
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            className="rounded-lg border border-chalk-300 px-3 py-2 outline-none focus:border-forest-500"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          Subtitle
          <input
            value={form.subtitle}
            onChange={(e) => setForm((f) => ({ ...f, subtitle: e.target.value }))}
            className="rounded-lg border border-chalk-300 px-3 py-2 outline-none focus:border-forest-500"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          Description
          <textarea
            required
            rows={4}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            className="rounded-lg border border-chalk-300 px-3 py-2 outline-none focus:border-forest-500"
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1 text-sm">
            Category
            <select
              required
              value={form.categoryId}
              onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
              className="rounded-lg border border-chalk-300 px-3 py-2 outline-none focus:border-forest-500"
            >
              <option value="">Select…</option>
              {categories?.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Level
            <select
              value={form.level}
              onChange={(e) => setForm((f) => ({ ...f, level: e.target.value }))}
              className="rounded-lg border border-chalk-300 px-3 py-2 outline-none focus:border-forest-500"
            >
              <option value="BEGINNER">Beginner</option>
              <option value="INTERMEDIATE">Intermediate</option>
              <option value="ADVANCED">Advanced</option>
              <option value="ALL_LEVELS">All levels</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <label className="flex flex-col gap-1 text-sm">
            Price
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              className="rounded-lg border border-chalk-300 px-3 py-2 outline-none focus:border-forest-500"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Discount price
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.discountPrice}
              onChange={(e) => setForm((f) => ({ ...f, discountPrice: e.target.value }))}
              className="rounded-lg border border-chalk-300 px-3 py-2 outline-none focus:border-forest-500"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Currency
            <input
              value={form.currency}
              onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value }))}
              className="rounded-lg border border-chalk-300 px-3 py-2 outline-none focus:border-forest-500"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1 text-sm">
          Learning objectives (one per line)
          <textarea
            rows={3}
            value={form.learningObjectives}
            onChange={(e) => setForm((f) => ({ ...f, learningObjectives: e.target.value }))}
            className="rounded-lg border border-chalk-300 px-3 py-2 outline-none focus:border-forest-500"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          Requirements (one per line)
          <textarea
            rows={3}
            value={form.requirements}
            onChange={(e) => setForm((f) => ({ ...f, requirements: e.target.value }))}
            className="rounded-lg border border-chalk-300 px-3 py-2 outline-none focus:border-forest-500"
          />
        </label>

        <Button type="submit" disabled={saving} className="mt-2">
          {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create course'}
        </Button>
      </form>

      {isEdit && <CourseCurriculumEditor courseId={id} />}
      {isEdit && <QuizEditor courseId={id} />}
    </div>
  );
}
