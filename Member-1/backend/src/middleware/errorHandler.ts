import { Request, Response, NextFunction } from 'express';
import { sendError } from '../utils/apiResponse';

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  console.error('[backend:error]', err.message);
  sendError(res, 'INTERNAL_ERROR', err.message || 'An unexpected error occurred.', 500);
}
