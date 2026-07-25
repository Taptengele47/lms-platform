import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { ChevronLeft, CheckCircle2, XCircle } from 'lucide-react';
import { quizApi } from '../../api/extras.api';
import Button from '../../components/ui/Button';

export default function QuizTake() {
  const { enrollmentId, quizId } = useParams();
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);

  const { data: quiz, isLoading } = useQuery({
    queryKey: ['quiz-take', quizId],
    queryFn: () => quizApi.getForLearner(quizId).then((r) => r.data.data),
  });

  const submit = useMutation({
    mutationFn: () =>
      quizApi.submitAttempt(
        quizId,
        Object.entries(answers).map(([questionId, response]) => ({ questionId, response }))
      ),
    onSuccess: (res) => setResult(res.data.data),
  });

  const setAnswer = (questionId, value) => setAnswers((a) => ({ ...a, [questionId]: value }));

  const toggleMultiAnswer = (questionId, optionId) => {
    setAnswers((a) => {
      const current = Array.isArray(a[questionId]) ? a[questionId] : [];
      const next = current.includes(optionId)
        ? current.filter((v) => v !== optionId)
        : [...current, optionId];
      return { ...a, [questionId]: next };
    });
  };

  if (isLoading) return <p className="mx-auto max-w-2xl px-6 py-20 text-center text-ink-500">Loading…</p>;
  if (!quiz) return <p className="mx-auto max-w-2xl px-6 py-20 text-center text-ink-500">Quiz not found.</p>;

  if (result) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-6 py-24 text-center">
        {result.passed ? (
          <CheckCircle2 className="h-12 w-12 text-forest-500" />
        ) : (
          <XCircle className="h-12 w-12 text-red-500" />
        )}
        <h1 className="mt-4 font-display text-2xl font-semibold text-ink-900">
          {result.passed ? 'Passed!' : 'Not quite'}
        </h1>
        <p className="mt-2 text-sm text-ink-500">
          You scored {result.score}% ({quiz.passingScore}% needed to pass).
        </p>
        <Link to={`/learn/${enrollmentId}`}>
          <Button className="mt-6">Back to course</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <Link to={`/learn/${enrollmentId}`} className="flex items-center gap-1 text-sm text-ink-500 hover:text-forest-600">
        <ChevronLeft className="h-4 w-4" /> Back to course
      </Link>
      <h1 className="mt-3 font-display text-2xl font-semibold text-ink-900">{quiz.title}</h1>
      <p className="mt-1 text-sm text-ink-500">{quiz.questions.length} questions &middot; {quiz.passingScore}% to pass</p>

      <form
        onSubmit={(e) => { e.preventDefault(); submit.mutate(); }}
        className="mt-6 flex flex-col gap-6"
      >
        {quiz.questions.map((q, i) => (
          <div key={q.id} className="rounded-xl2 border border-chalk-200 bg-white p-4">
            <p className="font-medium text-ink-900">{i + 1}. {q.prompt}</p>

            {q.type === 'SHORT_ANSWER' && (
              <input
                value={answers[q.id] || ''}
                onChange={(e) => setAnswer(q.id, e.target.value)}
                className="mt-3 w-full rounded-lg border border-chalk-300 px-3 py-2 text-sm outline-none focus:border-forest-500"
              />
            )}

            {q.type === 'MULTIPLE_CHOICE' || q.type === 'TRUE_FALSE' ? (
              <div className="mt-3 flex flex-col gap-2">
                {q.options?.map((opt) => (
                  <label key={opt.id} className="flex items-center gap-2 text-sm text-ink-700">
                    <input
                      type="radio"
                      name={q.id}
                      checked={answers[q.id] === opt.id}
                      onChange={() => setAnswer(q.id, opt.id)}
                    />
                    {opt.text}
                  </label>
                ))}
              </div>
            ) : null}

            {q.type === 'MULTIPLE_ANSWER' && (
              <div className="mt-3 flex flex-col gap-2">
                {q.options?.map((opt) => (
                  <label key={opt.id} className="flex items-center gap-2 text-sm text-ink-700">
                    <input
                      type="checkbox"
                      checked={Array.isArray(answers[q.id]) && answers[q.id].includes(opt.id)}
                      onChange={() => toggleMultiAnswer(q.id, opt.id)}
                    />
                    {opt.text}
                  </label>
                ))}
              </div>
            )}
          </div>
        ))}

        <Button type="submit" disabled={submit.isPending} className="self-start">
          {submit.isPending ? 'Submitting…' : 'Submit quiz'}
        </Button>
      </form>
    </div>
  );
}
