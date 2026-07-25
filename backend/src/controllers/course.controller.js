const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-');
}

const sortMap = {
  popular: { enrollments: { _count: 'desc' } },
  rating: { createdAt: 'desc' }, // computed rating handled below via reviews aggregate in a real impl
  newest: { createdAt: 'desc' },
  price_asc: { price: 'asc' },
  price_desc: { price: 'desc' },
};

// GET /courses - public catalog with search, filters, sorting, pagination
const listCourses = asyncHandler(async (req, res) => {
  const { search, category, level, minPrice, maxPrice, freeOnly, sort, page, limit } = req.query;

  const where = {
    status: 'PUBLISHED',
    ...(search && {
      OR: [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ],
    }),
    ...(category && { category: { slug: category } }),
    ...(level && { level }),
    ...(freeOnly === true && { price: 0 }),
    ...((minPrice !== undefined || maxPrice !== undefined) && {
      price: { gte: minPrice ?? 0, lte: maxPrice ?? 999999 },
    }),
  };

  const [items, total] = await Promise.all([
    prisma.course.findMany({
      where,
      include: {
        category: true,
        instructor: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } },
        _count: { select: { enrollments: true, reviews: true } },
      },
      orderBy: sortMap[sort] || sortMap.newest,
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.course.count({ where }),
  ]);

  res.json({
    success: true,
    data: items,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

// GET /courses/mine - the current instructor/admin's own courses, any status
// (the public listCourses above always filters to PUBLISHED, which is
// useless for an instructor checking on their own drafts).
const listMyTeachingCourses = asyncHandler(async (req, res) => {
  const courses = await prisma.course.findMany({
    where: { instructorId: req.user.id },
    include: { category: true, _count: { select: { enrollments: true, reviews: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ success: true, data: courses });
});

// GET /courses/:id
const getCourseById = asyncHandler(async (req, res) => {
  const course = await prisma.course.findUnique({
    where: { id: req.params.id },
    include: {
      category: true,
      instructor: { select: { id: true, firstName: true, lastName: true, avatarUrl: true, bio: true } },
      sections: {
        orderBy: { order: 'asc' },
        include: { lessons: { orderBy: { order: 'asc' } } },
      },
      reviews: {
        include: { user: { select: { firstName: true, lastName: true, avatarUrl: true } } },
        orderBy: { createdAt: 'desc' },
        take: 20,
      },
      _count: { select: { enrollments: true, reviews: true } },
    },
  });

  if (!course) throw ApiError.notFound('Course not found');
  res.json({ success: true, data: course });
});

// POST /courses (instructor or admin)
const createCourse = asyncHandler(async (req, res) => {
  const data = req.body;
  const slug = `${slugify(data.title)}-${Date.now().toString(36)}`;

  const course = await prisma.course.create({
    data: {
      ...data,
      slug,
      instructorId: req.user.id,
      status: req.user.role === 'ADMIN' ? 'DRAFT' : 'PENDING_APPROVAL',
    },
  });

  res.status(201).json({ success: true, data: course });
});

// PUT /courses/:id (owner instructor or admin)
const updateCourse = asyncHandler(async (req, res) => {
  const course = await prisma.course.findUnique({ where: { id: req.params.id } });
  if (!course) throw ApiError.notFound('Course not found');
  if (course.instructorId !== req.user.id && req.user.role !== 'ADMIN') {
    throw ApiError.forbidden('You do not own this course');
  }

  const updated = await prisma.course.update({
    where: { id: req.params.id },
    data: req.body,
  });

  res.json({ success: true, data: updated });
});

// DELETE /courses/:id (admin only, enforced by route middleware)
const deleteCourse = asyncHandler(async (req, res) => {
  await prisma.course.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: 'Course deleted' });
});

// PATCH /courses/:id/publish (admin)
const publishCourse = asyncHandler(async (req, res) => {
  const course = await prisma.course.update({
    where: { id: req.params.id },
    data: { status: 'PUBLISHED', publishedAt: new Date() },
  });
  res.json({ success: true, data: course });
});

// PATCH /courses/:id/unpublish (admin)
const unpublishCourse = asyncHandler(async (req, res) => {
  const course = await prisma.course.update({
    where: { id: req.params.id },
    data: { status: 'UNPUBLISHED' },
  });
  res.json({ success: true, data: course });
});

module.exports = {
  listCourses,
  listMyTeachingCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  publishCourse,
  unpublishCourse,
};
