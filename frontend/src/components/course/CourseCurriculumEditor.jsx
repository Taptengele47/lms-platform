import { useState } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { Plus, Trash2, GripVertical, Captions } from 'lucide-react';
import { coursesApi } from '../../api/courses.api';
import { curriculumApi } from '../../api/extras.api';
import Button from '../ui/Button';

const LESSON_TYPES = ['VIDEO', 'AUDIO', 'PDF', 'IMAGE', 'TEXT', 'EXTERNAL_LINK'];

function LessonForm({ sectionId, onDone }) {
  const [form, setForm] = useState({
    title: '', type: 'VIDEO', contentUrl: '', captionsUrl: '', durationSec: 0, isPreview: false,
  });
  const [error, setError] = useState('');
  const create = useMutation({
    mutationFn: () => curriculumApi.createLesson(sectionId, form),
    onSuccess: onDone,
    onError: (err) => setError(err.response?.data?.message || 'Could not add lesson.'),
  });

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); create.mutate(); }}
      className="mt-2 flex flex-col gap-2 rounded-lg border border-chalk-200 bg-chalk-50 p-3"
    >
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="grid grid-cols-2 gap-2">
        <input
          required placeholder="Lesson title" value={form.title}
          onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
          className="rounded-lg border border-chalk-300 px-2 py-1.5 text-sm outline-none focus:border-forest-500"
        />
        <select
          value={form.type}
          onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
          className="rounded-lg border border-chalk-300 px-2 py-1.5 text-sm outline-none focus:border-forest-500"
        >
          {LESSON_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>
      <input
        placeholder="Content URL (video/audio/PDF/link)" value={form.contentUrl}
        onChange={(e) => setForm((f) => ({ ...f, contentUrl: e.target.value }))}
        className="rounded-lg border border-chalk-300 px-2 py-1.5 text-sm outline-none focus:border-forest-500"
      />
      <div className="flex items-center gap-2">
        <Captions className="h-4 w-4 shrink-0 text-ink-500" />
        <input
          placeholder="Captions/subtitles URL (.vtt) - for accessibility" value={form.captionsUrl}
          onChange={(e) => setForm((f) => ({ ...f, captionsUrl: e.target.value }))}
          className="w-full rounded-lg border border-chalk-300 px-2 py-1.5 text-sm outline-none focus:border-forest-500"
        />
      </div>
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 text-xs text-ink-700">
          <input
            type="checkbox" checked={form.isPreview}
            onChange={(e) => setForm((f) => ({ ...f, isPreview: e.target.checked }))}
          />
          Free preview lesson
        </label>
        <div className="flex gap-2">
          <Button type="button" variant="ghost" onClick={onDone}>Cancel</Button>
          <Button type="submit" disabled={create.isPending}>Add lesson</Button>
        </div>
      </div>
    </form>
  );
}

export default function CourseCurriculumEditor({ courseId }) {
  const queryClient = useQueryClient();
  const [newSectionTitle, setNewSectionTitle] = useState('');
  const [addingLessonTo, setAddingLessonTo] = useState(null);

  const { data: course, isLoading } = useQuery({
    queryKey: ['course', courseId],
    queryFn: () => coursesApi.getById(courseId).then((r) => r.data.data),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['course', courseId] });

  const [sectionError, setSectionError] = useState('');
  const addSection = useMutation({
    mutationFn: () => curriculumApi.createSection(courseId, { title: newSectionTitle }),
    onSuccess: () => { setNewSectionTitle(''); setSectionError(''); invalidate(); },
    onError: (err) => setSectionError(err.response?.data?.message || 'Could not add section.'),
  });
  const removeSection = useMutation({
    mutationFn: (id) => curriculumApi.deleteSection(id),
    onSuccess: invalidate,
  });
  const removeLesson = useMutation({
    mutationFn: (id) => curriculumApi.deleteLesson(id),
    onSuccess: invalidate,
  });

  if (isLoading) return <p className="mt-6 text-sm text-ink-500">Loading curriculum…</p>;

  return (
    <div className="mt-10 border-t border-chalk-200 pt-8">
      <h2 className="font-display text-xl font-semibold text-ink-900">Curriculum</h2>
      <p className="mt-1 text-sm text-ink-500">
        Organize the course into sections (units), each with lessons. Add
        captions for video/audio lessons so they're accessible to everyone.
      </p>

      <div className="mt-4 space-y-4">
        {(course?.sections || []).map((section) => (
          <div key={section.id} className="rounded-xl2 border border-chalk-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GripVertical className="h-4 w-4 text-chalk-300" />
                <p className="font-medium text-ink-900">{section.title}</p>
              </div>
              <button
                onClick={() => window.confirm('Delete this section and all its lessons?') && removeSection.mutate(section.id)}
                className="text-ink-500 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            <ul className="mt-3 space-y-1">
              {section.lessons.map((lesson) => (
                <li key={lesson.id} className="flex items-center justify-between rounded-lg bg-chalk-50 px-3 py-2 text-sm">
                  <span className="text-ink-700">
                    {lesson.title} <span className="font-mono text-xs text-ink-500">({lesson.type})</span>
                    {lesson.isPreview && <span className="ml-2 text-xs text-forest-600">Preview</span>}
                    {lesson.captionsUrl && <span className="ml-2 text-xs text-ink-500">CC</span>}
                  </span>
                  <button onClick={() => removeLesson.mutate(lesson.id)} className="text-ink-500 hover:text-red-600">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>

            {addingLessonTo === section.id ? (
              <LessonForm sectionId={section.id} onDone={() => { setAddingLessonTo(null); invalidate(); }} />
            ) : (
              <button
                onClick={() => setAddingLessonTo(section.id)}
                className="mt-3 flex items-center gap-1 text-sm text-forest-600 hover:underline"
              >
                <Plus className="h-3.5 w-3.5" /> Add lesson
              </button>
            )}
          </div>
        ))}
      </div>

      <form
        onSubmit={(e) => { e.preventDefault(); if (newSectionTitle.trim()) addSection.mutate(); }}
        className="mt-4 flex gap-2"
      >
        <input
          value={newSectionTitle}
          onChange={(e) => setNewSectionTitle(e.target.value)}
          placeholder="New section title (e.g. 'Unit 1: Getting Started')"
          className="flex-1 rounded-lg border border-chalk-300 px-3 py-2 text-sm outline-none focus:border-forest-500"
        />
        <Button type="submit" disabled={addSection.isPending}>
          <Plus className="h-4 w-4" /> Add section
        </Button>
      </form>
      {sectionError && <p className="mt-2 text-sm text-red-600">{sectionError}</p>}
    </div>
  );
}
