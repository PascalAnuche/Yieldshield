/**
 * User domain types — mirror the `users` table (.agent/skills/data-migration-runner/SKILL.md)
 * and the API user object (API.md).
 */

import type { AccessTier, DiagnosisCategory, Language, UserRole } from '../constants/ENUMS';

export interface User {
  readonly id: string;
  readonly name: string;
  readonly phone_or_email: string | null;
  readonly role: UserRole;
  readonly location: string | null;
  readonly language: Language;
  readonly farm_types: readonly DiagnosisCategory[];
  readonly tier: AccessTier;
  readonly is_guest: boolean;
  readonly created_at: string;
  readonly updated_at: string;
}

/** Compact user returned on auth (API.md POST /auth/otp/verify). */
export interface AuthUser {
  readonly id: string;
  readonly name: string;
  readonly role: UserRole;
  readonly tier: AccessTier;
  readonly language: Language;
}

export interface AuthTokens {
  readonly access_token: string;
  readonly refresh_token: string;
  readonly expires_in: number;
}
