import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { usersApi } from '../api/extras.api';
import Button from '../components/ui/Button';

export default function InstructorApply() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  if (user && user.role !== 'LEARNER') {
    return (
      <div className="mx-auto max-w-xl px-6 py-24 text-center">
        <h1 className="font-display text-2xl font-semibold text-ink-900">
          {user.role === 'INSTRUCTOR' ? "You're already an instructor" : 'Not applicable'}
        </h1>
        <p className="mt-2 text-sm text-ink-500">
          {user.role === 'INSTRUCTOR'
            ? 'Head to your Teaching dashboard to start building a course.'
            : 'Admin accounts already have full course management access.'}
        </p>
        <Button className="mt-6" onClick={() => navigate(user.role === 'INSTRUCTOR' ? '/instructor' : '/dashboard')}>
          Go to dashboard
        </Button>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    setError('');
    setSubmitting(true);
    try {
      await usersApi.applyForInstructor(message);
      setDone(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not submit your application.');
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="mx-auto max-w-xl px-6 py-24 text-center">
        <h1 className="font-display text-2xl font-semibold text-ink-900">Application submitted</h1>
        <p className="mt-2 text-sm text-ink-500">
          An administrator will review your pitch and approve your instructor
          account. You'll be able to create courses as soon as that happens.
        </p>
        <Button className="mt-6" onClick={() => navigate('/dashboard')}>
          Back to dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-6 py-16">
      <h1 className="font-display text-3xl font-semibold text-ink-900">Become an instructor</h1>
      <p className="mt-2 text-sm text-ink-500">
        Tell us what you'd teach and why you're the right person to teach it.
        An administrator reviews every application before you can publish a course.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
        {!user && (
          <p className="rounded-lg bg-marigold-500/10 px-3 py-2 text-sm text-marigold-600">
            You'll need to log in first — we'll bring you right back here.
          </p>
        )}
        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

        <label className="flex flex-col gap-1 text-sm">
          Your pitch
          <textarea
            required
            minLength={20}
            rows={6}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="What would you teach, what's your experience, and who is it for?"
            className="rounded-lg border border-chalk-300 px-3 py-2 outline-none focus:border-forest-500"
          />
        </label>

        <Button type="submit" disabled={submitting} className="w-full">
          {submitting ? 'Submitting…' : user ? 'Submit application' : 'Log in to apply'}
        </Button>
      </form>
    </div>
  );
}
