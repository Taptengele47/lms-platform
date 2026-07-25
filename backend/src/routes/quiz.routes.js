const express = require('express');
const controller = require('../controllers/quiz.controller');
const validate = require('../middleware/validate.middleware');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { quizSchema, questionSchema, attemptSchema } = require('../validators/quiz.validator');

const router = express.Router();

router.use(authenticate);

// Authoring - instructor/admin only
router.post(
  '/courses/:courseId/quizzes',
  authorize('INSTRUCTOR', 'ADMIN'),
  validate(quizSchema),
  controller.createQuiz
);
router.delete('/quizzes/:id', authorize('INSTRUCTOR', 'ADMIN'), controller.deleteQuiz);
router.post(
  '/quizzes/:quizId/questions',
  authorize('INSTRUCTOR', 'ADMIN'),
  validate(questionSchema),
  controller.addQuestion
);
router.delete('/questions/:id', authorize('INSTRUCTOR', 'ADMIN'), controller.deleteQuestion);

// Taking a quiz - any authenticated user (enrollment isn't re-checked here
// since reaching the quiz already requires being on the course player)
router.get('/courses/:courseId/quizzes', controller.listQuizzesForCourse);
router.get('/quizzes/:id', controller.getQuizForLearner);
router.post('/quizzes/:id/attempts', validate(attemptSchema), controller.submitAttempt);

module.exports = router;
