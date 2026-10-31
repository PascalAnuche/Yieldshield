/**
 * Request logger. Logs method, path, status, and duration — never PII or request bodies
 * (.agent/rules/security.md). Authentication failures and rate-limit hits are logged for
 * incident response.
 */

import { logger } from '../utils/logger';

import type { NextFunction, Request, Response } from 'express';

/**
 * The full path as the client sent it (`/api/v1/diagnoses`, not the router-relative `/`), without
 * the query string — signed image URLs carry their signature there.
 */
export function routePath(req: Request): string {
  return req.originalUrl.split('?')[0];
}

export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const start = Date.now();
  res.on('finish', () => {
    logger.info({
      method: req.method,
      path: routePath(req),
      status: res.statusCode,
      durationMs: Date.now() - start,
      userId: req.user?.id ?? null,
    });
  });
  // A connection that drops before we answer (a photo upload cut off on a weak network, an app
  // that gave up waiting) never fires 'finish' — without this it would leave no trace at all.
  res.on('close', () => {
    if (res.writableFinished) return;
    logger.warn({
      event: 'request_aborted',
      method: req.method,
      path: routePath(req),
      durationMs: Date.now() - start,
      userId: req.user?.id ?? null,
      // false: the body never fully arrived, so the upload itself was cut off.
      bodyComplete: req.complete,
      contentLength: req.headers['content-length'] ?? null,
    });
  });
  next();
}
