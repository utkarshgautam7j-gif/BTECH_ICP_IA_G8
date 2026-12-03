import { Response } from 'express';
import { ApiResponse } from '@autodev/shared';

export function sendSuccess<T>(res: Response, data: T, statusCode = 200): Response<ApiResponse<T>> {
  return res.status(statusCode).json({
    success: true,
    data,
  });
}

export function sendError(
  res: Response,
  code: string,
  message: string,
  statusCode = 400
): Response<ApiResponse<never>> {
  return res.status(statusCode).json({
    success: false,
    error: { code, message },
  });
}
