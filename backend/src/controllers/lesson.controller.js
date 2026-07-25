const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { assertCourseOwner } = require('./section.controller');

// POST /sections/:sectionId/lessons
const createLesson = asyncHandler(async (req, res) => {
  const section = await prisma.section.findUnique({ where: { id: req.params.sectionId } });
  if (!section) throw ApiError.notFound('Section not found');
  await assertCourseOwner(section.courseId, req.user);

  const count = await prisma.lesson.count({ where: { sectionId: req.params.sectionId } });
  const lesson = await prisma.lesson.create({
    data: {
      title: req.body.title,
      type: req.body.type,
      order: req.body.order ?? count,
      durationSec: req.body.durationSec ?? 0,
      contentUrl: req.body.contentUrl || null,
      captionsUrl: req.body.captionsUrl || null,
      isPreview: !!req.body.isPreview,
      sectionId: req.params.sectionId,
    },
  });
  res.status(201).json({ success: true, data: lesson });
});

async function getLessonCourseId(lessonId) {
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: { section: true },
  });
  if (!lesson) throw ApiError.notFound('Lesson not found');
  return { lesson, courseId: lesson.section.courseId };
}

// PUT /lessons/:id
const updateLesson = asyncHandler(async (req, res) => {
  const { courseId } = await getLessonCourseId(req.params.id);
  await assertCourseOwner(courseId, req.user);

  const updated = await prisma.lesson.update({
    where: { id: req.params.id },
    data: {
      title: req.body.title,
      type: req.body.type,
      order: req.body.order,
      durationSec: req.body.durationSec,
      contentUrl: req.body.contentUrl || null,
      captionsUrl: req.body.captionsUrl || null,
      isPreview: req.body.isPreview,
    },
  });
  res.json({ success: true, data: updated });
});

// DELETE /lessons/:id
const deleteLesson = asyncHandler(async (req, res) => {
  const { courseId } = await getLessonCourseId(req.params.id);
  await assertCourseOwner(courseId, req.user);

  await prisma.lesson.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: 'Lesson deleted' });
});

module.exports = { createLesson, updateLesson, deleteLesson };
