const express = require('express');
const controller = require('../controllers/lesson.controller');
const validate = require('../middleware/validate.middleware');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { lessonSchema } = require('../validators/curriculum.validator');

const router = express.Router();

router.use(authenticate, authorize('INSTRUCTOR', 'ADMIN'));

router.post('/sections/:sectionId/lessons', validate(lessonSchema), controller.createLesson);
router.put('/lessons/:id', validate(lessonSchema), controller.updateLesson);
router.delete('/lessons/:id', controller.deleteLesson);

module.exports = router;
