const express = require('express');
const controller = require('../controllers/enrollment.controller');
const { authenticate } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(authenticate);

router.post('/', controller.enrollFreeCourse);
router.get('/', controller.listMyEnrollments);
router.get('/:id', controller.getEnrollment);
router.post('/:id/progress', controller.updateLessonProgress);

module.exports = router;
