const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

function sanitizeUser(user) {
  const { password, emailVerifyToken, passwordResetToken, ...safe } = user;
  return safe;
}

// GET /admin/users?role=&status=&search=
const listUsers = asyncHandler(async (req, res) => {
  const { role, status, search } = req.query;
  const users = await prisma.user.findMany({
    where: {
      ...(role && { role }),
      ...(status && { status }),
      ...(search && {
        OR: [
          { firstName: { contains: search, mode: 'insensitive' } },
          { lastName: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
        ],
      }),
    },
    orderBy: { createdAt: 'desc' },
    include: { _count: { select: { enrollments: true, orders: true } } },
  });
  res.json({ success: true, data: users.map(sanitizeUser) });
});

// PATCH /admin/users/:id/suspend
const suspendUser = asyncHandler(async (req, res) => {
  const user = await prisma.user.update({ where: { id: req.params.id }, data: { status: 'SUSPENDED' } });
  res.json({ success: true, data: sanitizeUser(user) });
});

// PATCH /admin/users/:id/activate
const activateUser = asyncHandler(async (req, res) => {
  const user = await prisma.user.update({ where: { id: req.params.id }, data: { status: 'ACTIVE' } });
  res.json({ success: true, data: sanitizeUser(user) });
});

// DELETE /admin/users/:id
const deleteUser = asyncHandler(async (req, res) => {
  await prisma.user.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: 'User deleted' });
});

// GET /admin/coupons
const listCoupons = asyncHandler(async (req, res) => {
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } });
  res.json({ success: true, data: coupons });
});

// POST /admin/coupons  { code, type, value, maxRedemptions?, expiresAt? }
const createCoupon = asyncHandler(async (req, res) => {
  const { code, type, value, maxRedemptions, expiresAt } = req.body;

  const existing = await prisma.coupon.findUnique({ where: { code } });
  if (existing) throw ApiError.conflict('A coupon with this code already exists');

  const coupon = await prisma.coupon.create({
    data: {
      code: code.toUpperCase(),
      type,
      value,
      maxRedemptions: maxRedemptions || null,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
    },
  });
  res.status(201).json({ success: true, data: coupon });
});

// PATCH /admin/coupons/:id/deactivate
const deactivateCoupon = asyncHandler(async (req, res) => {
  const coupon = await prisma.coupon.update({ where: { id: req.params.id }, data: { isActive: false } });
  res.json({ success: true, data: coupon });
});

// GET /admin/dashboard - headline stats
// NOTE: this covers the core numbers only. Charts (revenue over time,
// geographic distribution, learner growth) need time-bucketed aggregation
// queries and a charting library on the frontend - see README roadmap.
const dashboardStats = asyncHandler(async (req, res) => {
  const [totalLearners, totalCourses, totalCertificates, revenueByCurrency, totalSales] = await Promise.all([
    prisma.user.count({ where: { role: 'LEARNER' } }),
    prisma.course.count({ where: { status: 'PUBLISHED' } }),
    prisma.certificate.count(),
    // Grouped by currency, not summed together - a single total across
    // orders in different currencies (e.g. USD + KES) would be meaningless.
    prisma.order.groupBy({
      by: ['currency'],
      where: { status: 'PAID' },
      _sum: { total: true },
      _count: true,
    }),
    prisma.order.count({ where: { status: 'PAID' } }),
  ]);

  res.json({
    success: true,
    data: {
      totalLearners,
      totalCourses,
      totalCertificates,
      totalSales,
      revenueByCurrency: revenueByCurrency.map((r) => ({
        currency: r.currency,
        total: r._sum.total || 0,
        orders: r._count,
      })),
    },
  });
});

// GET /admin/sales - flat list of paid orders, for a simple table view
const listSales = asyncHandler(async (req, res) => {
  const orders = await prisma.order.findMany({
    where: { status: { in: ['PAID', 'REFUNDED'] } },
    include: {
      user: { select: { firstName: true, lastName: true, email: true } },
      items: { include: { course: { select: { title: true } } } },
      payment: true,
    },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
  res.json({ success: true, data: orders });
});

// GET /admin/instructor-applications - learners with a pending pitch
const listInstructorApplications = asyncHandler(async (req, res) => {
  const users = await prisma.user.findMany({
    where: { instructorApplication: { not: null } },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ success: true, data: users.map(sanitizeUser) });
});

// PATCH /admin/users/:id/approve-instructor
const approveInstructor = asyncHandler(async (req, res) => {
  const user = await prisma.user.update({
    where: { id: req.params.id },
    data: { role: 'INSTRUCTOR', isApprovedInstructor: true, instructorApplication: null },
  });

  await prisma.notification.create({
    data: {
      userId: user.id,
      type: 'GENERAL',
      title: "You're approved as an instructor",
      message: 'Your instructor application was approved. Head to your Teaching dashboard to create your first course.',
    },
  });

  res.json({ success: true, data: sanitizeUser(user) });
});

// PATCH /admin/users/:id/reject-instructor
const rejectInstructor = asyncHandler(async (req, res) => {
  const user = await prisma.user.update({
    where: { id: req.params.id },
    data: { instructorApplication: null },
  });
  res.json({ success: true, data: sanitizeUser(user) });
});

// GET /admin/courses - every course, any status (admin review queue).
// Public GET /courses always filters to PUBLISHED, which is useless here -
// this is what lets an admin actually see and publish pending submissions.
const listAllCourses = asyncHandler(async (req, res) => {
  const courses = await prisma.course.findMany({
    include: {
      category: true,
      instructor: { select: { id: true, firstName: true, lastName: true, email: true } },
      _count: { select: { enrollments: true, reviews: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ success: true, data: courses });
});

module.exports = {
  listUsers,
  suspendUser,
  activateUser,
  deleteUser,
  listCoupons,
  createCoupon,
  deactivateCoupon,
  dashboardStats,
  listSales,
  listInstructorApplications,
  approveInstructor,
  rejectInstructor,
  listAllCourses,
};
