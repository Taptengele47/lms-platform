const express = require('express');
const controller = require('../controllers/payment.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

router.post('/create', authenticate, controller.createPayment);
router.post('/verify', authenticate, controller.verifyPayment);
router.post('/refund', authenticate, authorize('ADMIN'), controller.refundPayment);
router.get('/history', authenticate, controller.paymentHistory);

module.exports = router;
