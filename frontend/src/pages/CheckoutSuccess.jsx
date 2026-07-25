import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { paymentsApi } from '../api/courses.api';
import { useCart } from '../contexts/CartContext';
import Button from '../components/ui/Button';

export default function CheckoutSuccess() {
  const [params] = useSearchParams();
  const orderId = params.get('orderId');
  const { clear } = useCart();
  const [status, setStatus] = useState('verifying'); // verifying | success | error
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!orderId) {
      setStatus('error');
      setMessage('Missing order reference.');
      return;
    }
    paymentsApi
      .verify(orderId)
      .then(() => {
        setStatus('success');
        clear(); // empty the cart now that the order is paid
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err.response?.data?.message || 'We could not verify this payment.');
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-6 py-24 text-center">
      {status === 'verifying' && (
        <>
          <Loader2 className="h-10 w-10 animate-spin text-forest-500" />
          <p className="mt-4 text-sm text-ink-500">Confirming your payment…</p>
        </>
      )}
      {status === 'success' && (
        <>
          <CheckCircle2 className="h-12 w-12 text-forest-500" />
          <h1 className="mt-4 font-display text-2xl font-semibold text-ink-900">Payment confirmed</h1>
          <p className="mt-2 text-sm text-ink-500">Your course is unlocked and ready to go.</p>
          <Link to="/dashboard">
            <Button className="mt-6">Go to My Learning</Button>
          </Link>
        </>
      )}
      {status === 'error' && (
        <>
          <XCircle className="h-12 w-12 text-red-500" />
          <h1 className="mt-4 font-display text-2xl font-semibold text-ink-900">Couldn't confirm payment</h1>
          <p className="mt-2 text-sm text-ink-500">{message}</p>
          <Link to="/dashboard/payments">
            <Button variant="secondary" className="mt-6">Check payment history</Button>
          </Link>
        </>
      )}
    </div>
  );
}
