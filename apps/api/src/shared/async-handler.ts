import { Request, Response, NextFunction, RequestHandler } from 'express';

// Eliminates try/catch boilerplate in every controller method
export const asyncHandler = (fn: RequestHandler): RequestHandler =>
  (req: Request, res: Response, next: NextFunction) =>
    Promise.resolve(fn(req, res, next)).catch(next);
