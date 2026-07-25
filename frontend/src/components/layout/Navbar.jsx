import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, Bell, GraduationCap } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { items } = useCart();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 border-b border-chalk-200 bg-chalk-50/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-6 px-6 py-3">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-semibold text-ink-900">
          <GraduationCap className="h-6 w-6 text-forest-500" strokeWidth={2} />
          LearnHub
        </Link>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const q = new FormData(e.currentTarget).get('q');
            navigate(`/courses?search=${encodeURIComponent(q || '')}`);
          }}
          className="hidden flex-1 max-w-xl items-center gap-2 rounded-full border border-chalk-300 bg-white px-4 py-2 md:flex"
        >
          <Search className="h-4 w-4 text-ink-500" />
          <input
            name="q"
            placeholder="Search courses, instructors, skills…"
            className="w-full bg-transparent text-sm outline-none placeholder:text-ink-500"
          />
        </form>

        <nav className="ml-auto flex items-center gap-5 text-sm">
          <Link to="/courses" className="hidden text-ink-700 hover:text-forest-600 sm:inline">
            Browse
          </Link>

          {user && user.role === 'INSTRUCTOR' && (
            <Link to="/instructor" className="hidden text-ink-700 hover:text-forest-600 sm:inline">
              Teaching
            </Link>
          )}

          {user && (
            <Link to="/dashboard/notifications" aria-label="Notifications" className="text-ink-700 hover:text-forest-600">
              <Bell className="h-5 w-5" />
            </Link>
          )}

          <Link to="/cart" aria-label="Cart" className="relative text-ink-700 hover:text-forest-600">
            <ShoppingCart className="h-5 w-5" />
            {items.length > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-marigold-500 text-[10px] font-medium text-white">
                {items.length}
              </span>
            )}
          </Link>

          {user ? (
            <>
              <Link
                to={user.role === 'ADMIN' ? '/admin' : '/dashboard'}
                className="rounded-full bg-forest-500 px-4 py-2 font-medium text-white hover:bg-forest-600"
              >
                {user.role === 'ADMIN' ? 'Admin' : 'My Learning'}
              </Link>
              <button onClick={logout} className="text-ink-500 hover:text-ink-900">
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-ink-700 hover:text-forest-600">
                Log in
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-forest-500 px-4 py-2 font-medium text-white hover:bg-forest-600"
              >
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
