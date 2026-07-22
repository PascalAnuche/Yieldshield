/**
 * Narrows `req.user` to a non-optional value after `requireAuth`. Avoids non-null assertions in
 * route handlers (.agent/rules/code-style.md forbids `!`/`as`). Throws if called without auth.
 */

import { AppError } from './AppError';

import type { Request } from 'express';

export function currentUser(req: Request): Express.AuthenticatedUser {
  if (!req.user) throw AppError.unauthenticated();
  return req.user;
}
