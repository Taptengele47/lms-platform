const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

// Shared ownership check: only the course's own instructor or an admin may
// edit its curriculum.
async function assertCourseOwner(courseId, user) {
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) throw ApiError.notFound('Course not found');
  if (course.instructorId !== user.id && user.role !== 'ADMIN') {
    throw ApiError.forbidden('You do not own this course');
  }
  return course;
}

// POST /courses/:courseId/sections
const createSection = asyncHandler(async (req, res) => {
  await assertCourseOwner(req.params.courseId, req.user);

  const count = await prisma.section.count({ where: { courseId: req.params.courseId } });
  const section = await prisma.section.create({
    data: {
      title: req.body.title,
      order: req.body.order ?? count,
      courseId: req.params.courseId,
    },
  });
  res.status(201).json({ success: true, data: section });
});

// PUT /sections/:id
const updateSection = asyncHandler(async (req, res) => {
  const section = await prisma.section.findUnique({ where: { id: req.params.id } });
  if (!section) throw ApiError.notFound('Section not found');
  await assertCourseOwner(section.courseId, req.user);

  const updated = await prisma.section.update({
    where: { id: req.params.id },
    data: { title: req.body.title, order: req.body.order },
  });
  res.json({ success: true, data: updated });
});

// DELETE /sections/:id
const deleteSection = asyncHandler(async (req, res) => {
  const section = await prisma.section.findUnique({ where: { id: req.params.id } });
  if (!section) throw ApiError.notFound('Section not found');
  await assertCourseOwner(section.courseId, req.user);

  await prisma.section.delete({ where: { id: req.params.id } }); // cascades to its lessons
  res.json({ success: true, message: 'Section deleted' });
});

module.exports = { createSection, updateSection, deleteSection, assertCourseOwner };
