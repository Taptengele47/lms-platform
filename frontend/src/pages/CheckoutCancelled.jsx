import { Link } from 'react-router-dom';
import { XCircle } from 'lucide-react';
import Button from '../components/ui/Button';

export default function CheckoutCancelled() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-6 py-24 text-center">
      <XCircle className="h-12 w-12 text-ink-500" />
      <h1 className="mt-4 font-display text-2xl font-semibold text-ink-900">Checkout cancelled</h1>
      <p className="mt-2 text-sm text-ink-500">
        No charge was made. Your cart is still saved if you want to try again.
      </p>
      <Link to="/cart">
        <Button className="mt-6">Back to cart</Button>
      </Link>
    </div>
  );
}
