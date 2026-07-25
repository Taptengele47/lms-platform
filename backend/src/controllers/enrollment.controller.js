const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { issueCertificateIfEligible } = require('../services/certificate.service');

// POST /enrollments - direct enrollment path for FREE courses only.
// Paid courses are enrolled automatically once payment.controller.js confirms payment.
const enrollFreeCourse = asyncHandler(async (req, res) => {
  const { courseId } = req.body;

  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) throw ApiError.notFound('Course not found');
  if (Number(course.price) > 0) {
    throw ApiError.badRequest('This course requires payment. Use the checkout flow instead.');
  }

  const enrollment = await prisma.enrollment.upsert({
    where: { userId_courseId: { userId: req.user.id, courseId } },
    update: {},
    create: { userId: req.user.id, courseId },
  });

  res.status(201).json({ success: true, data: enrollment });
});

// GET /enrollments - the learner's own enrolled courses (dashboard "My Courses")
const listMyEnrollments = asyncHandler(async (req, res) => {
  const enrollments = await prisma.enrollment.findMany({
    where: { userId: req.user.id },
    include: {
      course: {
        include: {
          instructor: { select: { firstName: true, lastName: true } },
          category: true,
        },
      },
    },
    orderBy: { lastAccessedAt: 'desc' },
  });
  res.json({ success: true, data: enrollments });
});

// GET /enrollments/:id
const getEnrollment = asyncHandler(async (req, res) => {
  const enrollment = await prisma.enrollment.findUnique({
    where: { id: req.params.id },
    include: {
      course: { include: { sections: { include: { lessons: true }, orderBy: { order: 'asc' } } } },
      lessonProgress: true,
    },
  });

  if (!enrollment) throw ApiError.notFound('Enrollment not found');
  if (enrollment.userId !== req.user.id && req.user.role !== 'ADMIN') {
    throw ApiError.forbidden();
  }

  res.json({ success: true, data: enrollment });
});

// POST /enrollments/:id/progress - mark a lesson complete / update video position
const updateLessonProgress = asyncHandler(async (req, res) => {
  const { lessonId, completed, lastPositionSec, timeSpentSec } = req.body;

  const enrollment = await prisma.enrollment.findUnique({ where: { id: req.params.id } });
  if (!enrollment) throw ApiError.notFound('Enrollment not found');
  if (enrollment.userId !== req.user.id) throw ApiError.forbidden();

  await prisma.lessonProgress.upsert({
    where: { enrollmentId_lessonId: { enrollmentId: enrollment.id, lessonId } },
    update: { completed, lastPositionSec, timeSpentSec: { increment: timeSpentSec || 0 } },
    create: {
      enrollmentId: enrollment.id,
      lessonId,
      completed: !!completed,
      lastPositionSec: lastPositionSec || 0,
      timeSpentSec: timeSpentSec || 0,
    },
  });

  // Recompute overall course progress percentage.
  const course = await prisma.course.findUnique({
    where: { id: enrollment.courseId },
    include: { sections: { include: { lessons: true } } },
  });
  const totalLessons = course.sections.reduce((sum, s) => sum + s.lessons.length, 0);
  const completedCount = await prisma.lessonProgress.count({
    where: { enrollmentId: enrollment.id, completed: true },
  });
  const progressPct = totalLessons ? Math.round((completedCount / totalLessons) * 100) : 0;
  const isNowComplete = progressPct >= 100;

  const updated = await prisma.enrollment.update({
    where: { id: enrollment.id },
    data: {
      progressPct,
      lastAccessedAt: new Date(),
      completed: isNowComplete,
      completedAt: isNowComplete && !enrollment.completed ? new Date() : enrollment.completedAt,
    },
  });

  if (isNowComplete && !enrollment.completed) {
    await issueCertificateIfEligible(req.user.id, enrollment.courseId);
  }

  res.json({ success: true, data: updated });
});

module.exports = { enrollFreeCourse, listMyEnrollments, getEnrollment, updateLessonProgress };
