/**
 * Central error handler. Route handlers never let raw errors reach the client — every error is
 * converted to the standard error envelope with a user-safe message (.agent/rules/architecture.md,
 * code-style.md). Stack traces and internal detail are never exposed (.agent/rules/security.md).
 */

import { MulterError } from 'multer';

import { ApiErrorCode, ERROR_STATUS } from '@shared/constants/ERROR_CODES';

import { AppError } from '../utils/AppError';
import { logger } from '../utils/logger';
import { sendError } from '../utils/response';

import { routePath } from './requestLogger';

import type { NextFunction, Request, Response } from 'express';

export function notFoundHandler(_req: Request, res: Response): void {
  sendError(res, ERROR_STATUS[ApiErrorCode.NOT_FOUND], {
    code: ApiErrorCode.NOT_FOUND,
    message: 'The requested resource was not found.',
  });
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- Express identifies error handlers by arity (4 args).
export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    sendError(res, err.statusCode, { code: err.code, message: err.message, fields: err.fields });
    return;
  }

  if (err instanceof MulterError) {
    const isSize = err.code === 'LIMIT_FILE_SIZE';
    sendError(res, 400, {
      code: isSize ? ApiErrorCode.FILE_TOO_LARGE : ApiErrorCode.INVALID_FILE_FORMAT,
      message: isSize
        ? 'That image is larger than the 10MB limit. Please upload a smaller image.'
        : 'We could not process that upload. Please try a different image.',
    });
    return;
  }

  // Unknown error — log internally with no PII, return a generic message. A body that never fully
  // arrived means the client's upload was cut off: a network problem, not a server bug.
  logger.error({
    event: req.complete ? 'unhandled_error' : 'upload_interrupted',
    method: req.method,
    path: routePath(req),
    userId: req.user?.id ?? null,
    message: err instanceof Error ? err.message : 'unknown',
  });
  sendError(res, ERROR_STATUS[ApiErrorCode.INTERNAL_ERROR], {
    code: ApiErrorCode.INTERNAL_ERROR,
    message: 'Something went wrong. Please try again.',
  });
}
