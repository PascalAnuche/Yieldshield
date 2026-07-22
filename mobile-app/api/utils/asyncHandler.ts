/**
 * Wraps an async route handler so rejected promises are forwarded to the central error handler.
 * Keeps handlers thin and free of repetitive try/catch (.agent/rules/architecture.md).
 */

import type { NextFunction, Request, Response } from 'express';

type AsyncRouteHandler = (req: Request, res: Response, next: NextFunction) => Promise<unknown>;

export function asyncHandler(handler: AsyncRouteHandler) {
  return (req: Request, res: Response, next: NextFunction): void => {
    handler(req, res, next).catch(next);
  };
}
