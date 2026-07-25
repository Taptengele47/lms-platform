const express = require('express');
const controller = require('../controllers/user.controller');
const { authenticate } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(authenticate);
router.patch('/me', controller.updateProfile);
router.patch('/me/password', controller.changePassword);
router.post('/me/instructor-application', controller.applyForInstructor);

module.exports = router;
