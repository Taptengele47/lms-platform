import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import { useAuth } from '../contexts/AuthContext';

const schema = z.object({
  firstName: z.string().min(1, 'Required'),
  lastName: z.string().min(1, 'Required'),
  email: z.string().email('Enter a valid email'),
  password: z
    .string()
    .min(8, 'At least 8 characters')
    .regex(/[A-Z]/, 'Include an uppercase letter')
    .regex(/[0-9]/, 'Include a number'),
});

export default function Register() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await registerUser(values);
      setDone(true);
    } catch (err) {
      setServerError(err.response?.data?.message || 'Something went wrong. Please try again.');
    }
  };

  if (done) {
    return (
      <div className="mx-auto max-w-md px-6 py-24 text-center">
        <h1 className="font-display text-2xl font-semibold text-ink-900">Check your inbox</h1>
        <p className="mt-3 text-sm text-ink-500">
          We sent a verification link to your email. Verify it to activate your account, then log in.
        </p>
        <Button className="mt-6" onClick={() => navigate('/login')}>
          Go to login
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-md flex-col px-6 py-20">
      <h1 className="font-display text-3xl font-semibold text-ink-900">Create your account</h1>
      <p className="mt-2 text-sm text-ink-500">Start learning in minutes.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 flex flex-col gap-4">
        {serverError && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{serverError}</p>
        )}
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1 text-sm">
            First name
            <input
              {...register('firstName')}
              className="rounded-lg border border-chalk-300 px-3 py-2 outline-none focus:border-forest-500"
            />
            {errors.firstName && (
              <span className="text-xs text-red-600">{errors.firstName.message}</span>
            )}
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Last name
            <input
              {...register('lastName')}
              className="rounded-lg border border-chalk-300 px-3 py-2 outline-none focus:border-forest-500"
            />
            {errors.lastName && (
              <span className="text-xs text-red-600">{errors.lastName.message}</span>
            )}
          </label>
        </div>
        <label className="flex flex-col gap-1 text-sm">
          Email
          <input
            type="email"
            {...register('email')}
            className="rounded-lg border border-chalk-300 px-3 py-2 outline-none focus:border-forest-500"
          />
          {errors.email && <span className="text-xs text-red-600">{errors.email.message}</span>}
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Password
          <input
            type="password"
            {...register('password')}
            className="rounded-lg border border-chalk-300 px-3 py-2 outline-none focus:border-forest-500"
          />
          {errors.password && (
            <span className="text-xs text-red-600">{errors.password.message}</span>
          )}
        </label>
        <Button type="submit" disabled={isSubmitting} className="mt-2 w-full">
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-500">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-forest-600 hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
