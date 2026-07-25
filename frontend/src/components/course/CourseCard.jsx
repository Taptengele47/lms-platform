import { Link } from 'react-router-dom';
import { Star, Heart } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useWishlist } from '../../hooks/useWishlist';

export default function CourseCard({ course }) {
  const { user } = useAuth();
  const { isWishlisted, toggle } = useWishlist();
  const price = Number(course.discountPrice ?? course.price);
  const hasDiscount = course.discountPrice && Number(course.discountPrice) < Number(course.price);
  const wishlisted = user && isWishlisted(course.id);

  return (
    <Link
      to={`/courses/${course.id}`}
      className="group relative flex flex-col overflow-hidden rounded-xl2 border border-chalk-200 bg-white transition hover:-translate-y-1 hover:shadow-lg"
    >
      {user && (
        <button
          onClick={(e) => {
            e.preventDefault();
            toggle(course.id);
          }}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute right-3 top-3 z-10 rounded-full bg-white/90 p-2 shadow-sm hover:bg-white"
        >
          <Heart className={`h-4 w-4 ${wishlisted ? 'fill-marigold-500 text-marigold-500' : 'text-ink-500'}`} />
        </button>
      )}
      <div className="aspect-video w-full overflow-hidden bg-chalk-200">
        {course.thumbnailUrl ? (
          <img
            src={course.thumbnailUrl}
            alt={course.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center font-display text-2xl text-ink-500">
            {course.title?.[0]}
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <span className="font-mono text-[11px] uppercase tracking-wide text-forest-600">
          {course.category?.name}
        </span>
        <h3 className="font-display text-base font-semibold leading-snug text-ink-900">
          {course.title}
        </h3>
        <p className="text-sm text-ink-500">
          {course.instructor?.firstName} {course.instructor?.lastName}
        </p>
        <div className="mt-auto flex items-center justify-between pt-2">
          <div className="flex items-center gap-1 text-sm text-marigold-500">
            <Star className="h-4 w-4 fill-current" />
            <span className="font-medium">{course._count?.reviews ? '4.7' : 'New'}</span>
          </div>
          <div className="flex items-baseline gap-2">
            {hasDiscount && (
              <span className="text-xs text-ink-500 line-through">
                {course.currency} {Number(course.price).toFixed(2)}
              </span>
            )}
            <span className="font-mono font-semibold text-ink-900">
              {price === 0 ? 'Free' : `${course.currency} ${price.toFixed(2)}`}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
