import { Request, Response, NextFunction } from 'express';
import { AppError } from '../shared/errors';

export function errorHandler(err: Error, req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ error: err.message, code: err.code });
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    return res.status(422).json({ error: err.message, code: 'VALIDATION_ERROR' });
  }

  // Mongoose duplicate key
  if ((err as any).code === 11000) {
    return res.status(409).json({ error: 'Resource already exists', code: 'CONFLICT' });
  }

  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
}
