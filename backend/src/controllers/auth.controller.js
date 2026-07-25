const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { hashPassword, comparePassword } = require('../utils/password');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  generateSecureToken,
} = require('../utils/jwt');
const emailService = require('../services/email.service');

const REFRESH_COOKIE = 'refreshToken';
// In production the frontend and backend are on different domains (e.g.
// separate Render services), so this is a cross-origin request as far as
// the browser is concerned. SameSite=Lax cookies are NOT sent on
// cross-origin fetch/XHR (only on top-level navigation), so the refresh
// cookie would silently never arrive - it has to be None in that case.
// SameSite=None requires Secure=true, which is why both flip together.
const isProd = process.env.NODE_ENV === 'production';
const REFRESH_COOKIE_OPTS = {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? 'none' : 'lax',
  maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
};
// clearCookie just needs the matching identity options (httpOnly/secure/
// sameSite/path) to target the right cookie - maxAge is meaningless here and
// Express warns if you pass it, since "expire now" and "keep 30 days" conflict.
const CLEAR_COOKIE_OPTS = {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? 'none' : 'lax',
};

function sanitizeUser(user) {
  const { password, emailVerifyToken, passwordResetToken, ...safe } = user;
  return safe;
}

async function issueTokens(res, user) {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  await prisma.refreshToken.create({
    data: {
      token: refreshToken,
      userId: user.id,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  });

  res.cookie(REFRESH_COOKIE, refreshToken, REFRESH_COOKIE_OPTS);
  return accessToken;
}

// POST /auth/register
const register = asyncHandler(async (req, res) => {
  const { firstName, lastName, email, password } = req.body;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw ApiError.conflict('An account with this email already exists');

  const hashed = await hashPassword(password);
  const emailVerifyToken = generateSecureToken();

  const user = await prisma.user.create({
    data: {
      firstName,
      lastName,
      email,
      password: hashed,
      emailVerifyToken,
      emailVerifyExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  });

  await emailService.sendVerificationEmail(user, emailVerifyToken);
  if (process.env.NODE_ENV !== 'production') {
    console.log(`[dev] Verify link for ${email}: ${process.env.CLIENT_URL}/verify-email?token=${emailVerifyToken}`);
  }

  res.status(201).json({
    success: true,
    message: 'Account created. Please check your email to verify your account.',
    data: { user: sanitizeUser(user) },
  });
});

// POST /auth/verify-email
const verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.body;

  const user = await prisma.user.findFirst({ where: { emailVerifyToken: token } });
  if (!user || user.emailVerifyExpires < new Date()) {
    throw ApiError.badRequest('Verification link is invalid or has expired');
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      isEmailVerified: true,
      status: 'ACTIVE',
      emailVerifyToken: null,
      emailVerifyExpires: null,
    },
  });

  res.json({ success: true, message: 'Email verified successfully' });
});

// POST /auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await comparePassword(password, user.password))) {
    throw ApiError.unauthorized('Invalid email or password');
  }
  if (user.status === 'SUSPENDED') throw ApiError.forbidden('This account has been suspended');

  const accessToken = await issueTokens(res, user);

  res.json({
    success: true,
    data: { user: sanitizeUser(user), accessToken },
  });
});

// POST /auth/refresh
const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (!token) throw ApiError.unauthorized('No refresh token provided');

  let payload;
  try {
    payload = verifyRefreshToken(token);
  } catch {
    throw ApiError.unauthorized('Refresh token is invalid or expired');
  }

  const stored = await prisma.refreshToken.findUnique({ where: { token } });
  if (!stored || stored.revoked || stored.expiresAt < new Date()) {
    throw ApiError.unauthorized('Refresh token has been revoked');
  }

  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user) throw ApiError.unauthorized('User no longer exists');

  // Rotate: revoke the old refresh token and issue a new pair.
  await prisma.refreshToken.update({ where: { token }, data: { revoked: true } });
  const accessToken = await issueTokens(res, user);

  res.json({ success: true, data: { accessToken } });
});

// POST /auth/logout
const logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (token) {
    await prisma.refreshToken.updateMany({ where: { token }, data: { revoked: true } });
  }
  res.clearCookie(REFRESH_COOKIE, CLEAR_COOKIE_OPTS);
  res.json({ success: true, message: 'Logged out' });
});

// POST /auth/forgot-password
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });

  // Always return success to avoid leaking which emails are registered.
  if (user) {
    const resetToken = generateSecureToken();
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordResetToken: resetToken,
        passwordResetExpires: new Date(Date.now() + 60 * 60 * 1000),
      },
    });
    await emailService.sendPasswordResetEmail(user, resetToken);
  }

  res.json({
    success: true,
    message: 'If an account with that email exists, a reset link has been sent.',
  });
});

// POST /auth/reset-password
const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;

  const user = await prisma.user.findFirst({ where: { passwordResetToken: token } });
  if (!user || user.passwordResetExpires < new Date()) {
    throw ApiError.badRequest('Reset link is invalid or has expired');
  }

  const hashed = await hashPassword(password);
  await prisma.user.update({
    where: { id: user.id },
    data: { password: hashed, passwordResetToken: null, passwordResetExpires: null },
  });

  // Invalidate existing sessions so the old password can't be reused via a live refresh token.
  await prisma.refreshToken.updateMany({ where: { userId: user.id }, data: { revoked: true } });

  res.json({ success: true, message: 'Password has been reset. Please log in again.' });
});

// GET /auth/me
const me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: sanitizeUser(req.user) } });
});

module.exports = {
  register,
  verifyEmail,
  login,
  refresh,
  logout,
  forgotPassword,
  resetPassword,
  me,
};