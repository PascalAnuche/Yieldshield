/**
 * Express request augmentation. `req.user` is populated by the auth middleware on authenticated
 * routes; `req.rawBody` is preserved by the webhook route for signature verification
 * (.agent/skills/payment-integration/SKILL.md).
 */

import type { AccessTier, UserRole } from '@shared/constants/ENUMS';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface AuthenticatedUser {
      readonly id: string;
      readonly role: UserRole;
      readonly tier: AccessTier;
      readonly isGuest: boolean;
    }

    interface Request {
      user?: AuthenticatedUser;
      rawBody?: Buffer;
    }
  }
}

export {};
