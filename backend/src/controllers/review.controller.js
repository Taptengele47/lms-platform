const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

// POST /reviews  { courseId, rating, comment }
// Only learners who are enrolled in the course may review it.
const upsertReview = asyncHandler(async (req, res) => {
  const { courseId, rating, comment } = req.body;

  if (!rating || rating < 1 || rating > 5) {
    throw ApiError.badRequest('Rating must be between 1 and 5');
  }

  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId: req.user.id, courseId } },
  });
  if (!enrollment) throw ApiError.forbidden('You must be enrolled in this course to review it');

  const review = await prisma.review.upsert({
    where: { userId_courseId: { userId: req.user.id, courseId } },
    update: { rating, comment },
    create: { userId: req.user.id, courseId, rating, comment },
  });

  res.status(201).json({ success: true, data: review });
});

// DELETE /reviews/:id (owner or admin)
const deleteReview = asyncHandler(async (req, res) => {
  const review = await prisma.review.findUnique({ where: { id: req.params.id } });
  if (!review) throw ApiError.notFound('Review not found');
  if (review.userId !== req.user.id && req.user.role !== 'ADMIN') throw ApiError.forbidden();

  await prisma.review.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: 'Review deleted' });
});

// PATCH /reviews/:id/pin (admin) - feature a review on the course page
const togglePin = asyncHandler(async (req, res) => {
  const review = await prisma.review.findUnique({ where: { id: req.params.id } });
  if (!review) throw ApiError.notFound('Review not found');

  const updated = await prisma.review.update({
    where: { id: req.params.id },
    data: { isPinned: !review.isPinned },
  });
  res.json({ success: true, data: updated });
});

// GET /admin/reviews - every review platform-wide, for moderation
const listAllReviews = asyncHandler(async (req, res) => {
  const reviews = await prisma.review.findMany({
    include: {
      user: { select: { firstName: true, lastName: true, email: true } },
      course: { select: { id: true, title: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ success: true, data: reviews });
});

module.exports = { upsertReview, deleteReview, togglePin, listAllReviews };
