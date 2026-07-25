import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { paymentsApi } from '../api/courses.api';
import Button from '../components/ui/Button';

export default function Cart() {
  const { items, removeItem, total, clear, currency, hasMixedCurrencies } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [couponCode, setCouponCode] = useState('');
  const [gateway, setGateway] = useState('STRIPE');
  const [checkingOut, setCheckingOut] = useState(false);
  const [error, setError] = useState('');

  const handleCheckout = async () => {
    if (!user) return navigate('/login');
    if (hasMixedCurrencies) {
      setError('Your cart has courses in different currencies. Remove one before checking out.');
      return;
    }
    setError('');
    setCheckingOut(true);
    try {
      const { data } = await paymentsApi.checkout({
        courseIds: items.map((c) => c.id),
        couponCode: couponCode || undefined,
        gateway,
      });
      if (data.data.free) {
        clear();
        navigate('/dashboard');
      } else if (data.data.redirectUrl) {
        window.location.href = data.data.redirectUrl;
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Checkout failed. Please try again.');
    } finally {
      setCheckingOut(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-24 text-center">
        <h1 className="font-display text-2xl font-semibold text-ink-900">Your cart is empty</h1>
        <p className="mt-2 text-sm text-ink-500">Add a course to get started.</p>
        <Link to="/courses">
          <Button className="mt-6">Browse courses</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <h1 className="font-display text-3xl font-semibold text-ink-900">Your cart</h1>

      <div className="mt-6 grid gap-8 md:grid-cols-3">
        <div className="space-y-3 md:col-span-2">
          {items.map((course) => (
            <div key={course.id} className="flex items-center gap-4 rounded-xl2 border border-chalk-200 bg-white p-4">
              <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-lg bg-chalk-200 font-display text-lg text-ink-500">
                {course.title[0]}
              </div>
              <div className="flex-1">
                <p className="font-medium text-ink-900">{course.title}</p>
                <p className="font-mono text-sm text-ink-500">
                  {course.currency} {Number(course.discountPrice ?? course.price).toFixed(2)}
                </p>
              </div>
              <button
                onClick={() => removeItem(course.id)}
                aria-label="Remove"
                className="text-ink-500 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <aside className="h-fit rounded-xl2 border border-chalk-200 bg-white p-6">
          <div className="flex items-center justify-between text-sm text-ink-700">
            <span>Subtotal</span>
            <span className="font-mono">
              {hasMixedCurrencies ? '—' : `${currency} ${total.toFixed(2)}`}
            </span>
          </div>
          {hasMixedCurrencies && (
            <p className="mt-2 text-xs text-red-600">
              This cart has courses priced in different currencies and can't be checked out together.
            </p>
          )}
          <input
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value)}
            placeholder="Coupon code"
            className="mt-4 w-full rounded-lg border border-chalk-300 px-3 py-2 text-sm uppercase outline-none focus:border-forest-500"
          />

          <p className="mt-4 text-xs font-medium uppercase tracking-wide text-ink-500">Pay with</p>
          <div className="mt-2 flex gap-2">
            {[
              { value: 'STRIPE', label: 'Card (Stripe)' },
              { value: 'PAYSTACK', label: 'Paystack' },
            ].map((g) => (
              <button
                key={g.value}
                type="button"
                onClick={() => setGateway(g.value)}
                className={`flex-1 rounded-lg border px-3 py-2 text-sm ${
                  gateway === g.value
                    ? 'border-forest-500 bg-forest-500/10 text-forest-700'
                    : 'border-chalk-300 text-ink-700'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>

          {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
          <Button onClick={handleCheckout} disabled={checkingOut || hasMixedCurrencies} className="mt-4 w-full">
            {checkingOut ? 'Redirecting…' : 'Checkout'}
          </Button>
        </aside>
      </div>
    </div>
  );
}
