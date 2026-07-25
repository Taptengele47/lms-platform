const { z } = require('zod');

const sectionSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required').max(200),
    order: z.number().int().nonnegative().optional(),
  }),
});

const lessonSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required').max(200),
    type: z.enum(['VIDEO', 'AUDIO', 'PDF', 'IMAGE', 'TEXT', 'EXTERNAL_LINK']).default('VIDEO'),
    order: z.number().int().nonnegative().optional(),
    durationSec: z.number().int().nonnegative().optional(),
    contentUrl: z.string().max(2000).optional().or(z.literal('')),
    captionsUrl: z.string().max(2000).optional().or(z.literal('')),
    isPreview: z.boolean().optional(),
  }),
});

module.exports = { sectionSchema, lessonSchema };
