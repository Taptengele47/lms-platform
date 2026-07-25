const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

// GET /wishlist
const listWishlist = asyncHandler(async (req, res) => {
  const items = await prisma.wishlist.findMany({
    where: { userId: req.user.id },
    include: { course: { include: { category: true, instructor: { select: { firstName: true, lastName: true } } } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ success: true, data: items });
});

// POST /wishlist  { courseId }
const addToWishlist = asyncHandler(async (req, res) => {
  const { courseId } = req.body;
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) throw ApiError.notFound('Course not found');

  const item = await prisma.wishlist.upsert({
    where: { userId_courseId: { userId: req.user.id, courseId } },
    update: {},
    create: { userId: req.user.id, courseId },
  });
  res.status(201).json({ success: true, data: item });
});

// DELETE /wishlist/:courseId
const removeFromWishlist = asyncHandler(async (req, res) => {
  await prisma.wishlist
    .delete({ where: { userId_courseId: { userId: req.user.id, courseId: req.params.courseId } } })
    .catch(() => null); // idempotent - fine if it was already removed
  res.json({ success: true, message: 'Removed from wishlist' });
});

module.exports = { listWishlist, addToWishlist, removeFromWishlist };
