import { useState } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { quizApi } from '../../api/extras.api';
import Button from '../ui/Button';

const TYPES = ['MULTIPLE_CHOICE', 'TRUE_FALSE', 'MULTIPLE_ANSWER', 'SHORT_ANSWER'];

function QuestionForm({ quizId, onDone }) {
  const [type, setType] = useState('MULTIPLE_CHOICE');
  const [prompt, setPrompt] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [correctIndex, setCorrectIndex] = useState(0);
  const [correctIndexes, setCorrectIndexes] = useState([]);
  const [shortAnswer, setShortAnswer] = useState('');
  const [error, setError] = useState('');

  const create = useMutation({
    mutationFn: () => {
      let optionObjs, correctAnswer;
      if (type === 'TRUE_FALSE') {
        optionObjs = [{ id: 'true', text: 'True' }, { id: 'false', text: 'False' }];
        correctAnswer = correctIndex === 0 ? 'true' : 'false';
      } else if (type === 'SHORT_ANSWER') {
        optionObjs = undefined;
        correctAnswer = shortAnswer;
      } else {
        optionObjs = options.map((text, i) => ({ id: String(i), text }));
        correctAnswer =
          type === 'MULTIPLE_ANSWER' ? correctIndexes.map(String) : String(correctIndex);
      }
      return quizApi.addQuestion(quizId, { type, prompt, options: optionObjs, correctAnswer });
    },
    onSuccess: onDone,
    onError: (err) => setError(err.response?.data?.message || 'Could not add question.'),
  });

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); create.mutate(); }}
      className="mt-2 flex flex-col gap-2 rounded-lg border border-chalk-200 bg-chalk-50 p-3"
    >
      {error && <p className="text-sm text-red-600">{error}</p>}
      <select
        value={type}
        onChange={(e) => setType(e.target.value)}
        className="rounded-lg border border-chalk-300 px-2 py-1.5 text-sm"
      >
        {TYPES.map((t) => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}
      </select>
      <input
        required placeholder="Question prompt" value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        className="rounded-lg border border-chalk-300 px-2 py-1.5 text-sm"
      />

      {type === 'TRUE_FALSE' && (
        <div className="flex gap-4 text-sm">
          {['True', 'False'].map((label, i) => (
            <label key={label} className="flex items-center gap-1">
              <input type="radio" checked={correctIndex === i} onChange={() => setCorrectIndex(i)} />
              {label} (correct)
            </label>
          ))}
        </div>
      )}

      {(type === 'MULTIPLE_CHOICE' || type === 'MULTIPLE_ANSWER') && (
        <div className="flex flex-col gap-1">
          {options.map((opt, i) => (
            <div key={i} className="flex items-center gap-2">
              <input
                type={type === 'MULTIPLE_CHOICE' ? 'radio' : 'checkbox'}
                checked={type === 'MULTIPLE_CHOICE' ? correctIndex === i : correctIndexes.includes(i)}
                onChange={() => {
                  if (type === 'MULTIPLE_CHOICE') setCorrectIndex(i);
                  else
                    setCorrectIndexes((prev) =>
                      prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]
                    );
                }}
              />
              <input
                required placeholder={`Option ${i + 1}`} value={opt}
                onChange={(e) => setOptions((o) => o.map((v, j) => (j === i ? e.target.value : v)))}
                className="flex-1 rounded-lg border border-chalk-300 px-2 py-1.5 text-sm"
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() => setOptions((o) => [...o, ''])}
            className="self-start text-xs text-forest-600 hover:underline"
          >
            + Add option
          </button>
        </div>
      )}

      {type === 'SHORT_ANSWER' && (
        <input
          required placeholder="Correct answer (exact match, case-insensitive)" value={shortAnswer}
          onChange={(e) => setShortAnswer(e.target.value)}
          className="rounded-lg border border-chalk-300 px-2 py-1.5 text-sm"
        />
      )}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onDone}>Cancel</Button>
        <Button type="submit" disabled={create.isPending}>Add question</Button>
      </div>
    </form>
  );
}

export default function QuizEditor({ courseId }) {
  const queryClient = useQueryClient();
  const [newQuizTitle, setNewQuizTitle] = useState('');
  const [addingQuestionTo, setAddingQuestionTo] = useState(null);

  const { data: quizzes, isLoading } = useQuery({
    queryKey: ['course-quizzes', courseId],
    queryFn: () => quizApi.listForCourse(courseId).then((r) => r.data.data),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['course-quizzes', courseId] });

  const [quizError, setQuizError] = useState('');
  const createQuiz = useMutation({
    mutationFn: () => quizApi.create(courseId, { title: newQuizTitle, passingScore: 70 }),
    onSuccess: () => { setNewQuizTitle(''); setQuizError(''); invalidate(); },
    onError: (err) => setQuizError(err.response?.data?.message || 'Could not add quiz.'),
  });
  const removeQuiz = useMutation({ mutationFn: (id) => quizApi.remove(id), onSuccess: invalidate });
  const removeQuestion = useMutation({ mutationFn: (id) => quizApi.removeQuestion(id), onSuccess: invalidate });

  if (isLoading) return null;

  return (
    <div className="mt-10 border-t border-chalk-200 pt-8">
      <h2 className="font-display text-xl font-semibold text-ink-900">Quizzes</h2>
      <p className="mt-1 text-sm text-ink-500">
        Auto-graded quizzes learners take from the lesson player. Passing score defaults to 70%.
      </p>

      <div className="mt-4 space-y-4">
        {quizzes?.map((quiz) => (
          <div key={quiz.id} className="rounded-xl2 border border-chalk-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <p className="font-medium text-ink-900">
                {quiz.title} <span className="font-mono text-xs text-ink-500">({quiz._count.questions} questions, pass {quiz.passingScore}%)</span>
              </p>
              <button onClick={() => window.confirm('Delete this quiz?') && removeQuiz.mutate(quiz.id)} className="text-ink-500 hover:text-red-600">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            {addingQuestionTo === quiz.id ? (
              <QuestionForm quizId={quiz.id} onDone={() => { setAddingQuestionTo(null); invalidate(); }} />
            ) : (
              <button
                onClick={() => setAddingQuestionTo(quiz.id)}
                className="mt-3 flex items-center gap-1 text-sm text-forest-600 hover:underline"
              >
                <Plus className="h-3.5 w-3.5" /> Add question
              </button>
            )}
          </div>
        ))}
      </div>

      <form
        onSubmit={(e) => { e.preventDefault(); if (newQuizTitle.trim()) createQuiz.mutate(); }}
        className="mt-4 flex gap-2"
      >
        <input
          value={newQuizTitle}
          onChange={(e) => setNewQuizTitle(e.target.value)}
          placeholder="New quiz title (e.g. 'Module 1 Check')"
          className="flex-1 rounded-lg border border-chalk-300 px-3 py-2 text-sm outline-none focus:border-forest-500"
        />
        <Button type="submit" disabled={createQuiz.isPending}>
          <Plus className="h-4 w-4" /> Add quiz
        </Button>
      </form>
      {quizError && <p className="mt-2 text-sm text-red-600">{quizError}</p>}
    </div>
  );
}
