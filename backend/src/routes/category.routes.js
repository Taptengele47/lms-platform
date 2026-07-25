const express = require('express');
const controller = require('../controllers/category.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/', controller.listCategories);
router.post('/', authenticate, authorize('ADMIN'), controller.createCategory);
router.put('/:id', authenticate, authorize('ADMIN'), controller.updateCategory);
router.delete('/:id', authenticate, authorize('ADMIN'), controller.deleteCategory);

module.exports = router;
