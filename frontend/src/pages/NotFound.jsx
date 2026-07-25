import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-6 py-32 text-center">
      <p className="font-mono text-sm text-ink-500">404</p>
      <h1 className="mt-2 font-display text-2xl font-semibold text-ink-900">Page not found</h1>
      <p className="mt-2 text-sm text-ink-500">The page you're looking for doesn't exist.</p>
      <Link to="/" className="mt-6 font-medium text-forest-600 hover:underline">
        Back to home
      </Link>
    </div>
  );
}
