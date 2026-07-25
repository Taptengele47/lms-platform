const express = require('express');
const controller = require('../controllers/section.controller');
const validate = require('../middleware/validate.middleware');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { sectionSchema } = require('../validators/curriculum.validator');

const router = express.Router();

router.use(authenticate, authorize('INSTRUCTOR', 'ADMIN'));

router.post('/courses/:courseId/sections', validate(sectionSchema), controller.createSection);
router.put('/sections/:id', validate(sectionSchema), controller.updateSection);
router.delete('/sections/:id', controller.deleteSection);

module.exports = router;
