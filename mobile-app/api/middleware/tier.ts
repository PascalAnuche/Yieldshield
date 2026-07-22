/**
 * Tier enforcement middleware. Access decisions are always server-side — never from client state
 * (.agent/skills/payment-integration/SKILL.md). Must run after requireAuth.
 */

import { AccessTier } from '@shared/constants/ENUMS';

import { AppError } from '../utils/AppError';

import type { NextFunction, Request, Response } from 'express';

const TIER_RANK: Readonly<Record<AccessTier, number>> = {
  [AccessTier.FREE]: 0,
  [AccessTier.PREMIUM]: 1,
  [AccessTier.INSTITUTIONAL]: 2,
};

export function requireTier(minimum: AccessTier.PREMIUM | AccessTier.INSTITUTIONAL) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(AppError.unauthenticated());
      return;
    }

    const userRank = TIER_RANK[req.user.tier] ?? 0;
    if (userRank >= TIER_RANK[minimum]) {
      next();
      return;
    }

    next(AppError.tierRequired());
  };
}
