import { env } from '../../config/env.js';

export function errorHandler(err, req, res, next) {
  if (err.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400)) {
    return res.status(400).json({
      status: 'error',
      message: 'Invalid JSON payload',
    });
  }

  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((error) => ({
      field: error.path,
      message: error.message,
    }));

    return res.status(400).json({
      status: 'error',
      message: 'Database validation failed',
      details,
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      status: 'error',
      message: `Invalid value for field "${err.path}"`,
    });
  }

  if (err.code === 11000) {
    const duplicateFields = Object.keys(err.keyValue || {});
    const fieldList = duplicateFields.length ? duplicateFields.join(', ') : 'unique field';

    return res.status(409).json({
      status: 'error',
      message: `Duplicate value for ${fieldList}`,
    });
  }

  const statusCode = err.statusCode || 500;
  const isServerError = statusCode >= 500;

  if (isServerError) {
    console.error('Unhandled error:', err);
  }

  const message =
    isServerError && env.nodeEnv === 'production' && !err.isOperational
      ? 'Internal Server Error'
      : err.message || 'Internal Server Error';

  return res.status(statusCode).json({
    status: 'error',
    message,
  });
}