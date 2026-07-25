const ApiError = require('../utils/ApiError');

// 404 handler - place after all routes.
function notFoundHandler(req, res, next) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

// Central error handler - must be registered last with 4 args.
function errorHandler(err, req, res, next) {
  let { statusCode, message, details } = err;

  // Known Prisma error shapes
  if (err.code === 'P2002') {
    statusCode = 409;
    message = `A record with this ${err.meta?.target?.join(', ') || 'value'} already exists`;
  }
  if (err.code === 'P2025') {
    statusCode = 404;
    message = 'Record not found';
  }

  if (!statusCode) statusCode = 500;
  if (!message) message = 'Internal server error';

  if (process.env.NODE_ENV === 'development' && statusCode === 500) {
    // eslint-disable-next-line no-console
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    details: details || undefined,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
}

module.exports = { notFoundHandler, errorHandler };
