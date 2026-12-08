import { createAppError } from '../errors/appError.js';

export function notFound(req, res, next) {
  next(createAppError(`Route ${req.method} ${req.originalUrl} not found`, 404));
}