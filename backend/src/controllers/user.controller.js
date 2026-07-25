const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { hashPassword, comparePassword } = require('../utils/password');

function sanitizeUser(user) {
  const { password, emailVerifyToken, passwordResetToken, ...safe } = user;
  return safe;
}

// PATCH /users/me
const updateProfile = asyncHandler(async (req, res) => {
  const { firstName, lastName, bio, avatarUrl } = req.body;

  const updated = await prisma.user.update({
    where: { id: req.user.id },
    data: { firstName, lastName, bio, avatarUrl },
  });
  res.json({ success: true, data: sanitizeUser(updated) });
});

// PATCH /users/me/password
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const match = await comparePassword(currentPassword, req.user.password);
  if (!match) throw ApiError.badRequest('Current password is incorrect');

  const hashed = await hashPassword(newPassword);
  await prisma.user.update({ where: { id: req.user.id }, data: { password: hashed } });

  res.json({ success: true, message: 'Password updated' });
});

// POST /users/me/instructor-application  { message }
// Records a pitch for admin review - does NOT grant the INSTRUCTOR role by
// itself. An admin has to approve it (see admin.controller.js), which is
// the "administrator approval" step called for in the brief.
const applyForInstructor = asyncHandler(async (req, res) => {
  const { message } = req.body;

  if (req.user.role !== 'LEARNER') {
    throw ApiError.badRequest('Only learner accounts can apply to become an instructor');
  }
  if (!message || message.trim().length < 20) {
    throw ApiError.badRequest('Tell us a bit more - at least 20 characters');
  }
  if (req.user.instructorApplication) {
    throw ApiError.conflict('You already have a pending application');
  }

  await prisma.user.update({
    where: { id: req.user.id },
    data: { instructorApplication: message.trim() },
  });

  res.status(201).json({ success: true, message: 'Application submitted for review' });
});

module.exports = { updateProfile, changePassword, applyForInstructor };
