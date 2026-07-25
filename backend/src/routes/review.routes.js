const express = require('express');
const controller = require('../controllers/review.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

router.post('/', authenticate, controller.upsertReview);
router.delete('/:id', authenticate, controller.deleteReview);
router.patch('/:id/pin', authenticate, authorize('ADMIN'), controller.togglePin);

module.exports = router;
