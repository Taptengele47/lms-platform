import { useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { CheckCircle2, Circle, ChevronLeft, FileText, PlayCircle, ClipboardList } from 'lucide-react';
import { enrollmentsApi } from '../../api/courses.api';
import { quizApi } from '../../api/extras.api';
import Button from '../../components/ui/Button';

// YouTube/Vimeo links are the most common thing people paste as "content
// URL" - a plain <video src> tag can't play those, they need an iframe embed.
function getEmbedUrl(url) {
  if (!url) return null;
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  const vimeo = url.match(/vimeo\.com\/(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return null;
}

export default function CoursePlayer() {
  const { enrollmentId } = useParams();
  const queryClient = useQueryClient();
  const [activeLessonId, setActiveLessonId] = useState(null);
  const [videoError, setVideoError] = useState('');

  const { data: enrollment, isLoading } = useQuery({
    queryKey: ['enrollment', enrollmentId],
    queryFn: () => enrollmentsApi.getOne(enrollmentId).then((r) => r.data.data),
  });

  const { data: quizzes } = useQuery({
    queryKey: ['course-quizzes', enrollment?.courseId],
    queryFn: () => quizApi.listForCourse(enrollment.courseId).then((r) => r.data.data),
    enabled: !!enrollment?.courseId,
  });

  const allLessons = useMemo(
    () => (enrollment?.course.sections || []).flatMap((s) => s.lessons),
    [enrollment]
  );

  const activeLesson =
    allLessons.find((l) => l.id === activeLessonId) || allLessons[0];

  const progressByLesson = useMemo(() => {
    const map = new Map();
    (enrollment?.lessonProgress || []).forEach((p) => map.set(p.lessonId, p));
    return map;
  }, [enrollment]);

  const updateProgress = useMutation({
    mutationFn: (payload) => enrollmentsApi.updateProgress(enrollmentId, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['enrollment', enrollmentId] }),
  });

  const markComplete = (lessonId) => {
    updateProgress.mutate({ lessonId, completed: true, lastPositionSec: 0, timeSpentSec: 0 });
  };

  const goToNext = () => {
    const idx = allLessons.findIndex((l) => l.id === activeLesson?.id);
    const next = allLessons[idx + 1];
    if (next) setActiveLessonId(next.id);
  };

  if (isLoading) return <p className="px-6 py-20 text-center text-ink-500">Loading…</p>;
  if (!enrollment) return <p className="px-6 py-20 text-center text-ink-500">Enrollment not found.</p>;

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {/* Lesson content */}
      <div className="flex-1 bg-ink-900 text-chalk-100">
        <div className="flex items-center gap-3 border-b border-white/10 px-6 py-4">
          <Link to="/dashboard" className="text-chalk-300 hover:text-white">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <p className="font-display text-lg">{enrollment.course.title}</p>
        </div>

        <div className="mx-auto max-w-3xl px-6 py-10">
          {activeLesson ? (
            <>
              {activeLesson.type === 'VIDEO' && getEmbedUrl(activeLesson.contentUrl) ? (
                <div className="aspect-video overflow-hidden rounded-xl2 bg-black/40">
                  <iframe
                    src={getEmbedUrl(activeLesson.contentUrl)}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    title={activeLesson.title}
                  />
                </div>
              ) : activeLesson.type === 'VIDEO' ? (
                <div className="aspect-video overflow-hidden rounded-xl2 bg-black/40">
                  {activeLesson.contentUrl ? (
                    <video
                      key={activeLesson.id}
                      src={activeLesson.contentUrl}
                      controls
                      className="h-full w-full rounded-xl2"
                      onError={() => setVideoError('Could not load this video - check the content URL.')}
                    >
                      {activeLesson.captionsUrl && (
                        <track kind="captions" src={activeLesson.captionsUrl} default />
                      )}
                    </video>
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <PlayCircle className="h-16 w-16 text-chalk-300" />
                    </div>
                  )}
                </div>
              ) : activeLesson.type === 'AUDIO' ? (
                <div className="flex aspect-video flex-col items-center justify-center gap-4 rounded-xl2 bg-black/40">
                  <PlayCircle className="h-16 w-16 text-chalk-300" />
                  {activeLesson.contentUrl && (
                    <audio key={activeLesson.id} src={activeLesson.contentUrl} controls className="w-3/4" />
                  )}
                </div>
              ) : (
                <div className="flex aspect-video items-center justify-center rounded-xl2 bg-black/40">
                  <FileText className="h-16 w-16 text-chalk-300" />
                </div>
              )}
              {videoError && <p className="mt-2 text-sm text-red-400">{videoError}</p>}

              <h1 className="mt-6 font-display text-2xl font-semibold">{activeLesson.title}</h1>

              <div className="mt-6 flex gap-3">
                <Button onClick={() => markComplete(activeLesson.id)} disabled={updateProgress.isPending}>
                  Mark complete
                </Button>
                <Button variant="secondary" onClick={goToNext}>
                  Next lesson
                </Button>
              </div>
            </>
          ) : (
            <p className="text-chalk-300">This course doesn't have any lessons yet.</p>
          )}
        </div>
      </div>

      {/* Curriculum sidebar */}
      <aside className="w-full shrink-0 border-l border-chalk-200 bg-white md:w-80">
        <div className="border-b border-chalk-200 p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-500">Progress</p>
          <div className="mt-2 h-2 w-full rounded-full bg-chalk-200">
            <div className="h-2 rounded-full bg-forest-500" style={{ width: `${enrollment.progressPct}%` }} />
          </div>
          <p className="mt-1 font-mono text-xs text-ink-500">{enrollment.progressPct}% complete</p>
        </div>

        <div className="max-h-[70vh] overflow-y-auto">
          {(enrollment.course.sections || []).map((section) => (
            <div key={section.id}>
              <p className="bg-chalk-50 px-4 py-2 text-xs font-medium uppercase tracking-wide text-ink-500">
                {section.title}
              </p>
              {section.lessons.map((lesson) => {
                const done = progressByLesson.get(lesson.id)?.completed;
                const isActive = activeLesson?.id === lesson.id;
                return (
                  <button
                    key={lesson.id}
                    onClick={() => setActiveLessonId(lesson.id)}
                    className={`flex w-full items-center gap-2 px-4 py-3 text-left text-sm ${
                      isActive ? 'bg-forest-400/10 text-forest-700' : 'text-ink-700 hover:bg-chalk-50'
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-forest-500" />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-chalk-300" />
                    )}
                    {lesson.title}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {quizzes?.length > 0 && (
          <div className="border-t border-chalk-200">
            <p className="bg-chalk-50 px-4 py-2 text-xs font-medium uppercase tracking-wide text-ink-500">
              Quizzes
            </p>
            {quizzes.map((quiz) => (
              <Link
                key={quiz.id}
                to={`/learn/${enrollmentId}/quiz/${quiz.id}`}
                className="flex items-center gap-2 px-4 py-3 text-sm text-ink-700 hover:bg-chalk-50"
              >
                <ClipboardList className="h-4 w-4 shrink-0 text-forest-500" />
                {quiz.title}
              </Link>
            ))}
          </div>
        )}
      </aside>
    </div>
  );
}
