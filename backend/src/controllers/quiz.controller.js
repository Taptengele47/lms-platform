const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { assertCourseOwner } = require('./section.controller');

// POST /courses/:courseId/quizzes
const createQuiz = asyncHandler(async (req, res) => {
  await assertCourseOwner(req.params.courseId, req.user);

  const quiz = await prisma.quiz.create({
    data: {
      courseId: req.params.courseId,
      title: req.body.title,
      timeLimitSec: req.body.timeLimitSec,
      passingScore: req.body.passingScore,
    },
  });
  res.status(201).json({ success: true, data: quiz });
});

// DELETE /quizzes/:id
const deleteQuiz = asyncHandler(async (req, res) => {
  const quiz = await prisma.quiz.findUnique({ where: { id: req.params.id } });
  if (!quiz) throw ApiError.notFound('Quiz not found');
  await assertCourseOwner(quiz.courseId, req.user);

  await prisma.quiz.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: 'Quiz deleted' });
});

// POST /quizzes/:quizId/questions
const addQuestion = asyncHandler(async (req, res) => {
  const quiz = await prisma.quiz.findUnique({ where: { id: req.params.quizId } });
  if (!quiz) throw ApiError.notFound('Quiz not found');
  await assertCourseOwner(quiz.courseId, req.user);

  const count = await prisma.question.count({ where: { quizId: req.params.quizId } });
  const question = await prisma.question.create({
    data: {
      quizId: req.params.quizId,
      type: req.body.type,
      prompt: req.body.prompt,
      options: req.body.options || null,
      correctAnswer: req.body.correctAnswer,
      order: req.body.order ?? count,
    },
  });
  res.status(201).json({ success: true, data: question });
});

// DELETE /questions/:id
const deleteQuestion = asyncHandler(async (req, res) => {
  const question = await prisma.question.findUnique({
    where: { id: req.params.id },
    include: { quiz: true },
  });
  if (!question) throw ApiError.notFound('Question not found');
  await assertCourseOwner(question.quiz.courseId, req.user);

  await prisma.question.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: 'Question deleted' });
});

// GET /quizzes/:id - for a learner taking it. Correct answers are stripped
// so they can't just read the network response to cheat.
const getQuizForLearner = asyncHandler(async (req, res) => {
  const quiz = await prisma.quiz.findUnique({
    where: { id: req.params.id },
    include: { questions: { orderBy: { order: 'asc' } } },
  });
  if (!quiz) throw ApiError.notFound('Quiz not found');

  const safeQuestions = quiz.questions.map(({ correctAnswer, ...q }) => q);
  res.json({ success: true, data: { ...quiz, questions: safeQuestions } });
});

// GET /courses/:courseId/quizzes - list quizzes for a course (no correct answers)
const listQuizzesForCourse = asyncHandler(async (req, res) => {
  const quizzes = await prisma.quiz.findMany({
    where: { courseId: req.params.courseId },
    include: { _count: { select: { questions: true } } },
    orderBy: { createdAt: 'asc' },
  });
  res.json({ success: true, data: quizzes });
});

function isCorrect(question, response) {
  if (question.type === 'MULTIPLE_ANSWER') {
    const correct = new Set(question.correctAnswer);
    const given = new Set(Array.isArray(response) ? response : []);
    return correct.size === given.size && [...correct].every((v) => given.has(v));
  }
  if (question.type === 'SHORT_ANSWER') {
    return (
      typeof response === 'string' &&
      response.trim().toLowerCase() === String(question.correctAnswer).trim().toLowerCase()
    );
  }
  // MULTIPLE_CHOICE / TRUE_FALSE
  return response === question.correctAnswer;
}

// POST /quizzes/:id/attempts - submit and auto-grade
const submitAttempt = asyncHandler(async (req, res) => {
  const quiz = await prisma.quiz.findUnique({
    where: { id: req.params.id },
    include: { questions: true },
  });
  if (!quiz) throw ApiError.notFound('Quiz not found');

  const { answers } = req.body;
  const questionMap = new Map(quiz.questions.map((q) => [q.id, q]));

  let correctCount = 0;
  const gradedAnswers = answers.map(({ questionId, response }) => {
    const question = questionMap.get(questionId);
    if (!question) throw ApiError.badRequest(`Unknown question: ${questionId}`);
    const correct = isCorrect(question, response);
    if (correct) correctCount += 1;
    return { questionId, response, isCorrect: correct };
  });

  const score = quiz.questions.length
    ? Math.round((correctCount / quiz.questions.length) * 100)
    : 0;
  const passed = score >= quiz.passingScore;

  const attempt = await prisma.quizAttempt.create({
    data: {
      quizId: quiz.id,
      userId: req.user.id,
      score,
      passed,
      submittedAt: new Date(),
      answers: { create: gradedAnswers },
    },
    include: { answers: true },
  });

  res.status(201).json({ success: true, data: attempt });
});

module.exports = {
  createQuiz,
  deleteQuiz,
  addQuestion,
  deleteQuestion,
  getQuizForLearner,
  listQuizzesForCourse,
  submitAttempt,
};
