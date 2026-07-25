const { z } = require('zod');

const createCourseSchema = z.object({
  body: z.object({
    title: z.string().min(3).max(200),
    subtitle: z.string().max(300).optional(),
    description: z.string().min(20),
    categoryId: z.string().uuid(),
    price: z.number().nonnegative().default(0),
    discountPrice: z.number().nonnegative().optional(),
    currency: z.string().length(3).default('USD'),
    level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'ALL_LEVELS']).default('ALL_LEVELS'),
    language: z.string().default('English'),
    learningObjectives: z.array(z.string()).default([]),
    requirements: z.array(z.string()).default([]),
  }),
});

const updateCourseSchema = z.object({
  body: createCourseSchema.shape.body.partial(),
});

const listCoursesQuerySchema = z.object({
  query: z.object({
    search: z.string().optional(),
    category: z.string().optional(),
    level: z.string().optional(),
    minPrice: z.coerce.number().optional(),
    maxPrice: z.coerce.number().optional(),
    freeOnly: z.coerce.boolean().optional(),
    sort: z.enum(['popular', 'rating', 'newest', 'price_asc', 'price_desc']).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(12),
  }),
});

module.exports = { createCourseSchema, updateCourseSchema, listCoursesQuerySchema };
