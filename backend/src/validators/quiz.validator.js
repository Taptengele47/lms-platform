const { z } = require('zod');

const quizSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required').max(200),
    timeLimitSec: z.number().int().positive().optional(),
    passingScore: z.number().int().min(0).max(100).default(70),
  }),
});

const optionSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
});

const questionSchema = z.object({
  body: z
    .object({
      type: z.enum(['MULTIPLE_CHOICE', 'TRUE_FALSE', 'MULTIPLE_ANSWER', 'SHORT_ANSWER']),
      prompt: z.string().min(1, 'Prompt is required'),
      options: z.array(optionSchema).optional(),
      correctAnswer: z.union([z.string(), z.array(z.string())]),
      order: z.number().int().nonnegative().optional(),
    })
    .refine(
      (data) => data.type === 'SHORT_ANSWER' || (data.options && data.options.length >= 2),
      { message: 'At least 2 options are required for this question type', path: ['options'] }
    ),
});

const attemptSchema = z.object({
  body: z.object({
    answers: z.array(
      z.object({
        questionId: z.string().uuid(),
        response: z.union([z.string(), z.array(z.string())]),
      })
    ),
  }),
});

module.exports = { quizSchema, questionSchema, attemptSchema };
