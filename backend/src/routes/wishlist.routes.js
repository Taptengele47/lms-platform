const express = require('express');
const controller = require('../controllers/wishlist.controller');
const { authenticate } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(authenticate);
router.get('/', controller.listWishlist);
router.post('/', controller.addToWishlist);
router.delete('/:courseId', controller.removeFromWishlist);

module.exports = router;
