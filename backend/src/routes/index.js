const express = require('express');

const router = express.Router();

router.use('/auth', require('./auth.routes'));
router.use('/users', require('./user.routes'));
router.use('/courses', require('./course.routes'));
router.use('/categories', require('./category.routes'));
router.use('/enrollments', require('./enrollment.routes'));
router.use('/payments', require('./payment.routes'));
router.use('/wishlist', require('./wishlist.routes'));
router.use('/reviews', require('./review.routes'));
router.use('/certificates', require('./certificate.routes'));
router.use('/notifications', require('./notification.routes'));
router.use('/', require('./section.routes'));
router.use('/', require('./lesson.routes'));
router.use('/', require('./quiz.routes'));
router.use('/admin', require('./admin.routes'));
router.use('/newsletter', require('./newsletter.routes'));

// TODO (Phase 2): mount routes for quizzes, assignments, and email
// campaigns as those controllers are built out. Each should follow the same
// controller/route/validator pattern established above.

module.exports = router;
