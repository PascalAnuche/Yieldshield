/**
 * Frontend auth service. Calls the API and transforms responses; no business logic, no rendering
 * (.agent/rules/architecture.md). Persists tokens to secure storage.
 */

import type { ServiceResult } from '@shared/types/api.types';
import type { AuthTokens, AuthUser } from '@shared/types/user.types';
import type { OtpVerifyInput, RegisterInput } from '@shared/validation/auth.validation';

import { request } from './apiClient';
import { clearTokens, setTokens } from './secureStorage';

interface SessionResponse extends AuthTokens {
  readonly user: AuthUser;
  /** Set on endpoints that can create an account (API.md): true when this session just did. */
  readonly is_new_user?: boolean;
}

export type SocialProvider = 'google' | 'apple';

export interface SocialSignInResult {
  readonly user: AuthUser;
  readonly isNewUser: boolean;
}

export interface EmailRegisterInput {
  readonly name: string;
  readonly email: string;
  readonly phone?: string;
  readonly password: string;
}

export interface EmailLoginInput {
  readonly email: string;
  readonly password: string;
}

async function persist(result: ServiceResult<SessionResponse>): Promise<ServiceResult<AuthUser>> {
  if (result.error) return { data: null, error: result.error };
  await setTokens(result.data.access_token, result.data.refresh_token);
  return { data: result.data.user, error: null };
}

export const authService = {
  async register(input: RegisterInput): Promise<ServiceResult<{ user_id: string }>> {
    return request('/auth/register', { method: 'POST', body: input, auth: false });
  },

  async requestOtp(phoneOrEmail: string): Promise<ServiceResult<{ expires_in: number }>> {
    return request('/auth/otp/request', { method: 'POST', body: { phone_or_email: phoneOrEmail }, auth: false });
  },

  async verifyOtp(input: OtpVerifyInput): Promise<ServiceResult<AuthUser>> {
    const result = await request<SessionResponse>('/auth/otp/verify', { method: 'POST', body: input, auth: false });
    return persist(result);
  },

  async continueAsGuest(): Promise<ServiceResult<AuthUser>> {
    const result = await request<SessionResponse>('/auth/guest', { method: 'POST', auth: false });
    return persist(result);
  },

  async signInWithProvider(
    provider: SocialProvider,
    idToken?: string,
    name?: string
  ): Promise<ServiceResult<SocialSignInResult>> {
    const body: Record<string, unknown> = { provider };
    if (idToken) body.id_token = idToken;
    if (name) body.name = name;
    const result = await request<SessionResponse>('/auth/social', {
      method: 'POST',
      body,
      auth: false,
    });
    if (result.error) return { data: null, error: result.error };
    await setTokens(result.data.access_token, result.data.refresh_token);
    return { data: { user: result.data.user, isNewUser: result.data.is_new_user === true }, error: null };
  },

  async registerWithEmail(input: EmailRegisterInput): Promise<ServiceResult<AuthUser>> {
    const result = await request<SessionResponse>('/auth/email/register', { method: 'POST', body: input, auth: false });
    return persist(result);
  },

  async loginWithEmail(input: EmailLoginInput): Promise<ServiceResult<AuthUser>> {
    const result = await request<SessionResponse>('/auth/email/login', { method: 'POST', body: input, auth: false });
    return persist(result);
  },

  async requestPasswordReset(email: string): Promise<ServiceResult<{ message: string }>> {
    return request('/auth/password/reset', { method: 'POST', body: { email }, auth: false });
  },

  async logout(): Promise<void> {
    await request('/auth/logout', { method: 'POST' });
    await clearTokens();
  },
};
