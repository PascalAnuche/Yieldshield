/**
 * Request logger. Logs method, path, status, and duration — never PII or request bodies
 * (.agent/rules/security.md). Authentication failures and rate-limit hits are logged for
 * incident response.
 */

import { logger } from '../utils/logger';

import type { NextFunction, Request, Response } from 'express';

export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const start = Date.now();
  res.on('finish', () => {
    logger.info({
      method: req.method,
      path: req.path,
      status: res.statusCode,
      durationMs: Date.now() - start,
      userId: req.user?.id ?? null,
    });
  });
  next();
}
