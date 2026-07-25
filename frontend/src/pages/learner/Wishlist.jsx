import { Link } from 'react-router-dom';
import { useWishlist } from '../../hooks/useWishlist';
import { useCart } from '../../contexts/CartContext';
import Button from '../../components/ui/Button';

export default function Wishlist() {
  const { items, toggle } = useWishlist();
  const { addItem } = useCart();

  if (items.length === 0) {
    return (
      <div className="max-w-2xl py-16 text-center">
        <h1 className="font-display text-2xl font-semibold text-ink-900">Your wishlist is empty</h1>
        <p className="mt-2 text-sm text-ink-500">Save courses here to purchase later.</p>
        <Link to="/courses">
          <Button className="mt-6">Browse courses</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-3xl font-semibold text-ink-900">Wishlist</h1>
      <div className="mt-6 space-y-3">
        {items.map(({ course }) => (
          <div key={course.id} className="flex items-center gap-4 rounded-xl2 border border-chalk-200 bg-white p-4">
            <Link
              to={`/courses/${course.id}`}
              className="flex h-14 w-20 shrink-0 items-center justify-center rounded-lg bg-chalk-200 font-display text-lg text-ink-500"
            >
              {course.title[0]}
            </Link>
            <div className="flex-1">
              <Link to={`/courses/${course.id}`} className="font-medium text-ink-900 hover:text-forest-600">
                {course.title}
              </Link>
              <p className="font-mono text-sm text-ink-500">
                {course.currency} {Number(course.discountPrice ?? course.price).toFixed(2)}
              </p>
            </div>
            <Button variant="secondary" onClick={() => addItem(course)}>
              Add to cart
            </Button>
            <Button variant="ghost" onClick={() => toggle(course.id)}>
              Remove
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
