/**
 * Response envelope helpers. Every route returns the standard shape
 * (.agent/skills/api-route-scaffolder/SKILL.md). Routes stay thin: parse, call service, respond.
 */

import type { ApiErrorBody, PaginationMeta } from '@shared/types/api.types';
import type { Response } from 'express';

export function sendSuccess<T>(res: Response, data: T, status = 200): Response {
  return res.status(status).json({ success: true, data });
}

export function sendPaginated<T>(
  res: Response,
  data: readonly T[],
  meta: PaginationMeta,
  status = 200
): Response {
  return res.status(status).json({ success: true, data, meta });
}

export function sendError(res: Response, status: number, error: ApiErrorBody): Response {
  return res.status(status).json({ success: false, error });
}
