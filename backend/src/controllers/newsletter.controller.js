const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /newsletter  { email }  - public, no auth required
const subscribe = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email || !EMAIL_RE.test(email)) {
    throw ApiError.badRequest('Enter a valid email address');
  }

  await prisma.newsletterSubscriber.upsert({
    where: { email: email.toLowerCase().trim() },
    update: {},
    create: { email: email.toLowerCase().trim() },
  });

  res.status(201).json({ success: true, message: 'Subscribed' });
});

module.exports = { subscribe };
