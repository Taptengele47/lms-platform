import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Star, Clock, BarChart3, Globe, Heart, Share2, ShoppingCart, Check } from 'lucide-react';
import { coursesApi, enrollmentsApi, paymentsApi } from '../api/courses.api';
import { reviewsApi } from '../api/extras.api';
import Button from '../components/ui/Button';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { useWishlist } from '../hooks/useWishlist';

export default function CourseDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addItem, isInCart } = useCart();
  const { isWishlisted, toggle } = useWishlist();
  const queryClient = useQueryClient();
  const [openSection, setOpenSection] = useState(0);
  const [enrolling, setEnrolling] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  const { data: course, isLoading } = useQuery({
    queryKey: ['course', id],
    queryFn: () => coursesApi.getById(id).then((r) => r.data.data),
  });

  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    setReviewSubmitting(true);
    try {
      await reviewsApi.upsert(course.id, reviewForm.rating, reviewForm.comment);
      await queryClient.invalidateQueries({ queryKey: ['course', id] });
      setReviewForm({ rating: 5, comment: '' });
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (isLoading) return <p className="mx-auto max-w-5xl px-6 py-20 text-ink-500">Loading…</p>;
  if (!course) return <p className="mx-auto max-w-5xl px-6 py-20 text-ink-500">Course not found.</p>;

  const totalLessons = course.sections?.reduce((sum, s) => sum + s.lessons.length, 0) || 0;
  const isFree = Number(course.price) === 0;

  const handleEnroll = async () => {
    if (!user) return navigate('/login');
    setEnrolling(true);
    try {
      if (isFree) {
        await enrollmentsApi.enrollFree(course.id);
        navigate('/dashboard');
      } else {
        const { data } = await paymentsApi.checkout({ courseIds: [course.id], gateway: 'STRIPE' });
        if (data.data.redirectUrl) window.location.href = data.data.redirectUrl;
      }
    } finally {
      setEnrolling(false);
    }
  };

  return (
    <div>
      <section className="border-b border-chalk-200 bg-ink-900 text-chalk-100">
        <div className="mx-auto max-w-5xl px-6 py-14">
          <span className="font-mono text-xs uppercase tracking-wide text-marigold-300">
            {course.category?.name}
          </span>
          <h1 className="mt-3 font-display text-3xl font-semibold md:text-4xl">{course.title}</h1>
          <p className="mt-3 max-w-2xl text-chalk-300">{course.subtitle || course.description}</p>
          <div className="mt-5 flex flex-wrap items-center gap-5 text-sm text-chalk-300">
            <span className="flex items-center gap-1 text-marigold-300">
              <Star className="h-4 w-4 fill-current" /> 4.7 ({course._count?.reviews || 0} reviews)
            </span>
            <span className="flex items-center gap-1">
              <BarChart3 className="h-4 w-4" /> {course.level.replace('_', ' ').toLowerCase()}
            </span>
            <span className="flex items-center gap-1">
              <Globe className="h-4 w-4" /> {course.language}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" /> {totalLessons} lessons
            </span>
          </div>
          <p className="mt-3 text-sm text-chalk-300">
            Taught by {course.instructor?.firstName} {course.instructor?.lastName}
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-5xl gap-10 px-6 py-10 md:grid-cols-3">
        <div className="md:col-span-2">
          <h2 className="font-display text-xl font-semibold text-ink-900">What you'll learn</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {(course.learningObjectives || []).map((o) => (
              <li key={o} className="flex items-start gap-2 text-sm text-ink-700">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-forest-500" />
                {o}
              </li>
            ))}
          </ul>

          <h2 className="mt-10 font-display text-xl font-semibold text-ink-900">Course content</h2>
          <div className="mt-3 divide-y divide-chalk-200 rounded-xl2 border border-chalk-200">
            {(course.sections || []).map((section, i) => (
              <div key={section.id}>
                <button
                  onClick={() => setOpenSection(openSection === i ? -1 : i)}
                  className="flex w-full items-center justify-between px-4 py-3 text-left"
                >
                  <span className="font-medium text-ink-900">{section.title}</span>
                  <span className="text-xs text-ink-500">{section.lessons.length} lessons</span>
                </button>
                {openSection === i && (
                  <ul className="bg-chalk-50 px-4 py-2">
                    {section.lessons.map((l) => (
                      <li key={l.id} className="flex items-center justify-between py-2 text-sm text-ink-700">
                        {l.title}
                        {l.isPreview && <span className="text-xs text-forest-600">Preview</span>}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>

          <h2 className="mt-10 font-display text-xl font-semibold text-ink-900">Requirements</h2>
          <ul className="mt-3 list-inside list-disc text-sm text-ink-700">
            {(course.requirements || []).map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>

          <h2 className="mt-10 font-display text-xl font-semibold text-ink-900">Student reviews</h2>
          {user && (
            <form onSubmit={submitReview} className="mt-4 rounded-xl2 border border-chalk-200 bg-white p-4">
              <p className="text-sm font-medium text-ink-900">Leave a review</p>
              <div className="mt-2 flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    type="button"
                    key={n}
                    onClick={() => setReviewForm((f) => ({ ...f, rating: n }))}
                    aria-label={`${n} stars`}
                  >
                    <Star
                      className={`h-5 w-5 ${n <= reviewForm.rating ? 'fill-marigold-500 text-marigold-500' : 'text-chalk-300'}`}
                    />
                  </button>
                ))}
              </div>
              <textarea
                value={reviewForm.comment}
                onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                placeholder="What did you think of this course?"
                rows={3}
                className="mt-3 w-full rounded-lg border border-chalk-300 px-3 py-2 text-sm outline-none focus:border-forest-500"
              />
              <Button type="submit" disabled={reviewSubmitting} className="mt-3">
                {reviewSubmitting ? 'Submitting…' : 'Submit review'}
              </Button>
              <p className="mt-2 text-xs text-ink-500">
                You'll need to be enrolled in this course for the review to be accepted.
              </p>
            </form>
          )}

          <div className="mt-6 space-y-4">
            {(course.reviews || []).length === 0 && (
              <p className="text-sm text-ink-500">No reviews yet — be the first to leave one.</p>
            )}
            {(course.reviews || []).map((r) => (
              <div key={r.id} className="rounded-xl2 border border-chalk-200 bg-white p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-ink-900">
                    {r.user?.firstName} {r.user?.lastName}
                  </p>
                  <div className="flex text-marigold-500">
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                </div>
                {r.comment && <p className="mt-2 text-sm text-ink-700">{r.comment}</p>}
              </div>
            ))}
          </div>
        </div>

        <aside className="h-fit rounded-xl2 border border-chalk-200 bg-white p-6">
          <p className="font-mono text-2xl font-semibold text-ink-900">
            {isFree ? 'Free' : `${course.currency} ${Number(course.discountPrice ?? course.price).toFixed(2)}`}
          </p>
          <Button onClick={handleEnroll} disabled={enrolling} className="mt-4 w-full">
            {enrolling ? 'Please wait…' : 'Enroll now'}
          </Button>
          {!isFree && (
            <Button
              variant="secondary"
              className="mt-2 w-full"
              disabled={isInCart(course.id)}
              onClick={() => addItem(course)}
            >
              {isInCart(course.id) ? (
                <>
                  <Check className="h-4 w-4" /> In cart
                </>
              ) : (
                <>
                  <ShoppingCart className="h-4 w-4" /> Add to cart
                </>
              )}
            </Button>
          )}
          <div className="mt-3 flex gap-2">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => (user ? toggle(course.id) : navigate('/login'))}
            >
              <Heart className={`h-4 w-4 ${user && isWishlisted(course.id) ? 'fill-marigold-500 text-marigold-500' : ''}`} />
              Wishlist
            </Button>
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => navigator.clipboard?.writeText(window.location.href)}
            >
              <Share2 className="h-4 w-4" /> Share
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}
