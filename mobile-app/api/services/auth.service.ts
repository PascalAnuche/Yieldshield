/**
 * Auth service. Owns OTP issuance/verification, token signing, refresh-token rotation, and session
 * invalidation. Tokens are short-lived; refresh tokens are rotated on every use and a reused token
 * invalidates the whole session (.agent/rules/security.md). OTPs and refresh tokens are stored
 * hashed only.
 */

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import { AccessTier, Language, UserRole } from '@shared/constants/ENUMS';
import { ApiErrorCode } from '@shared/constants/ERROR_CODES';
import type { AuthTokens, AuthUser } from '@shared/types/user.types';
import type {
  EmailLoginInput,
  EmailRegisterInput,
  RegisterInput,
  SocialSignInInput,
} from '@shared/validation/auth.validation';

import { loadConfig } from '../config/env';
import { db } from '../db/knex';
import { TABLES, type UserRow } from '../models/tables';
import { notificationService } from './notification.service';
import { AppError } from '../utils/AppError';
import { generateOtp, randomToken, safeEqual, sha256 } from '../utils/crypto';
import { logger } from '../utils/logger';

const OTP_TTL_SECONDS = 300; // 5 minutes
const OTP_MAX_PER_WINDOW = 3;
const OTP_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const OTP_MAX_ATTEMPTS = 5;

function toAuthUser(row: UserRow): AuthUser {
  return { id: row.id, name: row.name, role: row.role, tier: row.tier, language: row.language };
}

function signAccessToken(row: Pick<UserRow, 'id' | 'role' | 'tier' | 'is_guest'>): string {
  const config = loadConfig();
  return jwt.sign(
    { sub: row.id, role: row.role, tier: row.tier, is_guest: row.is_guest },
    config.JWT_ACCESS_SECRET,
    { expiresIn: config.ACCESS_TOKEN_TTL_SECONDS }
  );
}

async function issueTokens(row: UserRow): Promise<AuthTokens> {
  const config = loadConfig();
  const refreshToken = randomToken();
  const expiresAt = new Date(Date.now() + config.REFRESH_TOKEN_TTL_SECONDS * 1000);

  await db(TABLES.SESSIONS).insert({
    user_id: row.id,
    refresh_token_hash: sha256(refreshToken),
    expires_at: expiresAt.toISOString(),
  });

  return {
    access_token: signAccessToken(row),
    refresh_token: refreshToken,
    expires_in: config.ACCESS_TOKEN_TTL_SECONDS,
  };
}

/** Issue and persist a hashed OTP. The raw code is dispatched out-of-band (SMS/email seam). */
async function dispatchOtp(phoneOrEmail: string): Promise<void> {
  const since = new Date(Date.now() - OTP_WINDOW_MS).toISOString();
  const [{ count }] = await db(TABLES.OTP_CODES)
    .where({ phone_or_email: phoneOrEmail })
    .andWhere('created_at', '>=', since)
    .count<{ count: string }[]>('* as count');

  if (Number(count) >= OTP_MAX_PER_WINDOW) {
    // Reuse RATE_LIMITED semantics for OTP throttling.
    throw new AppError(
      ApiErrorCode.RATE_LIMITED,
      'Too many code requests. Please wait a few minutes and try again.'
    );
  }

  const code = generateOtp();
  await db(TABLES.OTP_CODES).insert({
    phone_or_email: phoneOrEmail,
    code_hash: sha256(code),
    expires_at: new Date(Date.now() + OTP_TTL_SECONDS * 1000).toISOString(),
  });

  // TODO [YS-120]: dispatch `code` via the SMS/email provider. Never log the raw code.
  logger.info({ event: 'otp_dispatched' });
}

const BCRYPT_ROUNDS = 10;

/** Decode a JWT's payload claims without verifying the signature (see YS-121). */
function decodeJwtClaims(token: string): Record<string, unknown> | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    return JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8')) as Record<string, unknown>;
  } catch {
    return null;
  }
}

/**
 * The real human name the provider put in the token — the full `name` (e.g. "Pascal Buchi") when
 * present, else the `given_name`. Null when the token carries no name (e.g. Apple after the first
 * sign-in, or the dev fallback). Never derived from the email here.
 */
function claimName(claims: Record<string, unknown> | null): string | null {
  const full = typeof claims?.name === 'string' ? claims.name.trim() : '';
  if (full) return full;
  const given = typeof claims?.given_name === 'string' ? claims.given_name.trim() : '';
  return given || null;
}

/**
 * A display name for a NEW social account: the provider name, else a readable email local-part
 * (john.doe → John) — never the whole email. Falls back to the caller's provider default.
 */
function socialDisplayName(claims: Record<string, unknown> | null, email: string | null): string | null {
  const provided = claimName(claims);
  if (provided) return provided;
  if (email) {
    const token = email.split('@')[0].split(/[._-]+/).filter(Boolean)[0];
    if (token) return token.charAt(0).toUpperCase() + token.slice(1);
  }
  return null;
}

interface SessionResult {
  tokens: AuthTokens;
  user: AuthUser;
  isNewUser: boolean;
}

export const authService = {
  /** Email/password sign-up: creates the account and signs the user straight in. */
  async registerWithEmail(input: EmailRegisterInput): Promise<SessionResult> {
    const existing = await db<UserRow>(TABLES.USERS)
      .where({ phone_or_email: input.email })
      .first();
    if (existing) throw AppError.duplicate('An account with this email already exists. Sign in instead.');

    const [row] = await db<UserRow>(TABLES.USERS)
      .insert({
        name: input.name,
        phone_or_email: input.email,
        phone: input.phone ?? null,
        password_hash: await bcrypt.hash(input.password, BCRYPT_ROUNDS),
        role: UserRole.FARMER, // refined in the post-signup setup flow
        language: Language.EN,
        farm_types: JSON.stringify([]) as unknown as never,
        tier: AccessTier.FREE,
        is_guest: false,
      })
      .returning('*');

    await db(TABLES.NOTIFICATION_PREFERENCES).insert({ user_id: row.id });
    // A few starter notifications, so the screen has something in it on the first visit.
    await notificationService.seedStarters(row.id, row.language);

    return { tokens: await issueTokens(row), user: toAuthUser(row), isNewUser: true };
  },

  /** Email/password sign-in. One generic error for unknown email or wrong password. */
  async loginWithEmail(input: EmailLoginInput): Promise<SessionResult> {
    const row = await db<UserRow>(TABLES.USERS).where({ phone_or_email: input.email }).first();
    const invalid = new AppError(
      ApiErrorCode.UNAUTHENTICATED,
      'No account found with those details. Check them or create an account.'
    );
    if (!row || !row.password_hash) throw invalid;
    const matches = await bcrypt.compare(input.password, row.password_hash);
    if (!matches) throw invalid;

    return { tokens: await issueTokens(row), user: toAuthUser(row), isNewUser: false };
  },

  /**
   * Social sign-in (Google/Apple). When an identity token is provided (the native Apple sheet or
   * a Google OAuth flow), its `sub` claim is the stable per-user identity and `email` seeds the
   * account. Signature verification against the provider's JWKS is TODO [YS-121] — the claims are
   * decoded but not yet cryptographically verified. Without a token (web preview), a stable
   * development identity is used so the flow stays testable.
   */
  async socialSignIn(input: SocialSignInInput): Promise<SessionResult> {
    // TODO [YS-121]: verify the token signature against the provider's JWKS before trusting claims.
    const claims = input.id_token ? decodeJwtClaims(input.id_token) : null;
    const subject =
      typeof claims?.sub === 'string' && claims.sub.length > 0
        ? claims.sub
        : input.id_token
          ? sha256(input.id_token)
          : `dev-${input.provider}`;
    const email = typeof claims?.email === 'string' ? claims.email.toLowerCase() : null;
    // The real name from the provider: the client-supplied one (Apple's fullName, first sign-in
    // only) takes precedence, then the token's name claim (Google). Never the email here.
    const providerName = (input.name && input.name.trim()) || claimName(claims);

    const existing = await db<UserRow>(TABLES.USERS)
      .where({ auth_provider: input.provider, provider_subject: subject })
      .first();
    if (existing) {
      // Keep the account in sync with the provider: if we now have a real name (or an email we
      // didn't have), refresh the stored values. This corrects accounts created before the name
      // handling improved (e.g. a name that was the email local-part). Only a real provider name is
      // used — never the email fallback — so a good name is never clobbered.
      const patch: Record<string, unknown> = {};
      if (providerName && providerName !== existing.name) patch.name = providerName;
      if (email && !existing.phone_or_email) {
        const taken = await db<UserRow>(TABLES.USERS)
          .where({ phone_or_email: email })
          .whereNot({ id: existing.id })
          .first();
        if (!taken) patch.phone_or_email = email;
      }
      const row =
        Object.keys(patch).length > 0
          ? (
              await db<UserRow>(TABLES.USERS)
                .where({ id: existing.id })
                .update({ ...patch, updated_at: new Date().toISOString() })
                .returning('*')
            )[0]
          : existing;
      return { tokens: await issueTokens(row), user: toAuthUser(row), isNewUser: false };
    }

    // Only attach the email if no other account already owns it (unique login identifier).
    const emailTaken = email
      ? await db<UserRow>(TABLES.USERS).where({ phone_or_email: email }).first()
      : null;

    const fallbackName = input.provider === 'google' ? 'Google User' : 'Apple User';
    const name = providerName ?? socialDisplayName(claims, email) ?? fallbackName;

    const [row] = await db<UserRow>(TABLES.USERS)
      .insert({
        name,
        phone_or_email: email && !emailTaken ? email : null,
        auth_provider: input.provider,
        provider_subject: subject,
        role: UserRole.FARMER, // refined in the post-signup setup flow
        language: Language.EN,
        farm_types: JSON.stringify([]) as unknown as never,
        tier: AccessTier.FREE,
        is_guest: false,
      })
      .returning('*');

    await db(TABLES.NOTIFICATION_PREFERENCES).insert({ user_id: row.id });
    // A few starter notifications, so the screen has something in it on the first visit.
    await notificationService.seedStarters(row.id, row.language);

    return { tokens: await issueTokens(row), user: toAuthUser(row), isNewUser: true };
  },

  /** Password reset request. Always succeeds — account existence is never revealed. */
  async requestPasswordReset(email: string): Promise<void> {
    const row = await db<UserRow>(TABLES.USERS).where({ phone_or_email: email }).first();
    // TODO [YS-122]: issue a hashed, expiring reset token and dispatch the email.
    logger.info({ event: 'password_reset_requested', known_account: Boolean(row) });
  },

  async register(input: RegisterInput): Promise<{ userId: string }> {
    const existing = await db<UserRow>(TABLES.USERS)
      .where({ phone_or_email: input.phone_or_email })
      .first();
    if (existing) throw AppError.duplicate('An account with these details already exists.');

    const [row] = await db<UserRow>(TABLES.USERS)
      .insert({
        name: input.name,
        phone_or_email: input.phone_or_email,
        role: input.role,
        location: input.location ?? null,
        language: input.language,
        farm_types: JSON.stringify(input.farm_types) as unknown as never,
        tier: AccessTier.FREE,
        is_guest: false,
      })
      .returning('*');

    await db(TABLES.NOTIFICATION_PREFERENCES).insert({ user_id: row.id });
    // A few starter notifications, so the screen has something in it on the first visit.
    await notificationService.seedStarters(row.id, row.language);
    await dispatchOtp(input.phone_or_email);

    return { userId: row.id };
  },

  async requestOtp(phoneOrEmail: string): Promise<{ expiresIn: number }> {
    await dispatchOtp(phoneOrEmail);
    return { expiresIn: OTP_TTL_SECONDS };
  },

  async verifyOtp(
    phoneOrEmail: string,
    otp: string
  ): Promise<{ tokens: AuthTokens; user: AuthUser }> {
    const record = await db(TABLES.OTP_CODES)
      .where({ phone_or_email: phoneOrEmail, consumed: false })
      .orderBy('created_at', 'desc')
      .first();

    if (!record || new Date(record.expires_at).getTime() < Date.now()) {
      throw AppError.validation('That code is invalid or has expired. Request a new one.');
    }
    if (record.attempts >= OTP_MAX_ATTEMPTS) {
      throw AppError.validation('Too many incorrect attempts. Request a new code.');
    }
    if (!safeEqual(record.code_hash, sha256(otp))) {
      await db(TABLES.OTP_CODES).where({ id: record.id }).increment('attempts', 1);
      throw AppError.validation('That code is incorrect. Please try again.');
    }

    await db(TABLES.OTP_CODES).where({ id: record.id }).update({ consumed: true });

    const user = await db<UserRow>(TABLES.USERS)
      .where({ phone_or_email: phoneOrEmail })
      .first();
    if (!user) throw AppError.notFound('No account found. Please register first.');

    return { tokens: await issueTokens(user), user: toAuthUser(user) };
  },

  async createGuest(): Promise<{ tokens: AuthTokens; user: AuthUser }> {
    const [row] = await db<UserRow>(TABLES.USERS)
      .insert({
        name: 'Guest',
        phone_or_email: null,
        role: UserRole.FARMER,
        language: Language.EN,
        farm_types: JSON.stringify([]) as unknown as never,
        tier: AccessTier.FREE,
        is_guest: true,
      })
      .returning('*');

    return { tokens: await issueTokens(row), user: toAuthUser(row) };
  },

  async refresh(refreshToken: string): Promise<AuthTokens> {
    const hash = sha256(refreshToken);
    const session = await db(TABLES.SESSIONS).where({ refresh_token_hash: hash }).first();

    if (!session) throw AppError.unauthenticated('Please sign in again.');

    // Reuse of an already-rotated/revoked token: invalidate the entire session family.
    if (session.revoked || new Date(session.expires_at).getTime() < Date.now()) {
      await db(TABLES.SESSIONS).where({ user_id: session.user_id }).update({ revoked: true });
      throw AppError.unauthenticated('Your session is no longer valid. Please sign in again.');
    }

    const user = await db<UserRow>(TABLES.USERS).where({ id: session.user_id }).first();
    if (!user) throw AppError.unauthenticated('Please sign in again.');

    await db(TABLES.SESSIONS)
      .where({ id: session.id })
      .update({ revoked: true, rotated_at: new Date().toISOString() });

    return issueTokens(user);
  },

  async logout(userId: string): Promise<void> {
    await db(TABLES.SESSIONS).where({ user_id: userId }).update({ revoked: true });
  },

  async deleteAccount(userId: string): Promise<void> {
    // Cascade removes diagnoses, images, notifications, sessions, etc.
    await db(TABLES.USERS).where({ id: userId }).del();
  },
};
