/**
 * Authentication middleware. Verifies the access token on every authenticated request — no
 * client-side trust (.agent/rules/security.md). Populates `req.user`.
 */

import jwt from 'jsonwebtoken';

import { AccessTier, UserRole } from '@shared/constants/ENUMS';

import { loadConfig } from '../config/env';
import { AppError } from '../utils/AppError';

import type { NextFunction, Request, Response } from 'express';

interface AccessTokenPayload {
  readonly sub: string;
  readonly role: UserRole;
  readonly tier: AccessTier;
  readonly is_guest: boolean;
}

function extractBearer(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice('Bearer '.length).trim() || null;
}

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const token = extractBearer(req);
  if (!token) {
    next(AppError.unauthenticated());
    return;
  }

  try {
    const payload = jwt.verify(token, loadConfig().JWT_ACCESS_SECRET) as AccessTokenPayload;
    req.user = {
      id: payload.sub,
      role: payload.role,
      tier: payload.tier,
      isGuest: payload.is_guest,
    };
    next();
  } catch {
    next(AppError.unauthenticated('Your session has expired. Please sign in again.'));
  }
}
