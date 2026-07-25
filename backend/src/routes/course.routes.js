const express = require('express');
const controller = require('../controllers/course.controller');
const validate = require('../middleware/validate.middleware');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const {
  createCourseSchema,
  updateCourseSchema,
  listCoursesQuerySchema,
} = require('../validators/course.validator');

const router = express.Router();

// Public catalog + details
router.get('/', validate(listCoursesQuerySchema), controller.listCourses);
router.get('/mine', authenticate, authorize('INSTRUCTOR', 'ADMIN'), controller.listMyTeachingCourses);
router.get('/:id', controller.getCourseById);

// Instructor & admin
router.post(
  '/',
  authenticate,
  authorize('INSTRUCTOR', 'ADMIN'),
  validate(createCourseSchema),
  controller.createCourse
);
router.put(
  '/:id',
  authenticate,
  authorize('INSTRUCTOR', 'ADMIN'),
  validate(updateCourseSchema),
  controller.updateCourse
);
router.patch('/:id/publish', authenticate, authorize('ADMIN'), controller.publishCourse);
router.patch('/:id/unpublish', authenticate, authorize('ADMIN'), controller.unpublishCourse);
router.delete('/:id', authenticate, authorize('ADMIN'), controller.deleteCourse);

module.exports = router;
