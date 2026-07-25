const express = require('express');
const controller = require('../controllers/admin.controller');
const certificateController = require('../controllers/certificate.controller');
const reviewController = require('../controllers/review.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(authenticate, authorize('ADMIN'));

router.get('/dashboard', controller.dashboardStats);
router.get('/sales', controller.listSales);
router.get('/courses', controller.listAllCourses);
router.get('/certificates', certificateController.listAllCertificates);
router.get('/reviews', reviewController.listAllReviews);

router.get('/users', controller.listUsers);
router.patch('/users/:id/suspend', controller.suspendUser);
router.patch('/users/:id/activate', controller.activateUser);
router.delete('/users/:id', controller.deleteUser);

router.get('/coupons', controller.listCoupons);
router.post('/coupons', controller.createCoupon);
router.patch('/coupons/:id/deactivate', controller.deactivateCoupon);

router.get('/instructor-applications', controller.listInstructorApplications);
router.patch('/users/:id/approve-instructor', controller.approveInstructor);
router.patch('/users/:id/reject-instructor', controller.rejectInstructor);

module.exports = router;
