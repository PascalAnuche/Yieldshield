/**
 * Rate limiting middleware. Limits are applied to all public-facing routes per the documented
 * windows (.agent/rules/security.md, API.md). Keyed by user where authenticated, else by IP.
 */

import rateLimit from 'express-rate-limit';

import { ApiErrorCode } from '@shared/constants/ERROR_CODES';

import type { Request } from 'express';

interface RateLimiterOptions {
  readonly windowMs: number;
  readonly max: number;
  readonly keyBy?: 'ip' | 'userId';
}

export function rateLimiter({ windowMs, max, keyBy = 'ip' }: RateLimiterOptions) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req: Request): string => {
      if (keyBy === 'userId' && req.user) return req.user.id;
      return req.ip ?? 'unknown';
    },
    handler: (_req, res) => {
      res.status(429).json({
        success: false,
        error: {
          code: ApiErrorCode.RATE_LIMITED,
          message: 'Too many requests. Please slow down and try again shortly.',
        },
      });
    },
  });
}

/** Preset limiters matching the documented limits. */
export const authLimiter = rateLimiter({ windowMs: 60_000, max: 5, keyBy: 'ip' });
export const diagnosisLimiter = rateLimiter({ windowMs: 60_000, max: 20, keyBy: 'userId' });
export const chatLimiter = rateLimiter({ windowMs: 60_000, max: 30, keyBy: 'userId' });
export const generalLimiter = rateLimiter({ windowMs: 60_000, max: 100, keyBy: 'userId' });
