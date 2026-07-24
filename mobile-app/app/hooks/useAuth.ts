/**
 * Auth hook — orchestrates the auth service and global session state. Hooks orchestrate services
 * and manage state; they never render or hold business logic (.agent/rules/architecture.md).
 */

import { useCallback, useState } from 'react';

import type { ApiErrorBody } from '@shared/types/api.types';
import type { OtpVerifyInput } from '@shared/validation/auth.validation';

import {
  authService,
  type EmailLoginInput,
  type EmailRegisterInput,
  type SocialProvider,
} from '../services/auth.service';
import { useAppContext } from '../store/AppContext';

interface UseAuthResult {
  readonly isLoading: boolean;
  readonly error: ApiErrorBody | null;
  requestOtp(phoneOrEmail: string): Promise<boolean>;
  verifyOtp(input: OtpVerifyInput): Promise<boolean>;
  continueAsGuest(): Promise<boolean>;
  signInWithProvider(provider: SocialProvider, idToken?: string, name?: string): Promise<boolean>;
  registerWithEmail(input: EmailRegisterInput): Promise<boolean>;
  loginWithEmail(input: EmailLoginInput): Promise<boolean>;
  requestPasswordReset(email: string): Promise<boolean>;
  signOut(): Promise<void>;
}

export function useAuth(): UseAuthResult {
  const { setUser, setNeedsProfileSetup } = useAppContext();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<ApiErrorBody | null>(null);

  const requestOtp = useCallback(async (phoneOrEmail: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    const result = await authService.requestOtp(phoneOrEmail);
    setIsLoading(false);
    if (result.error) {
      setError(result.error);
      return false;
    }
    return true;
  }, []);

  const verifyOtp = useCallback(
    async (input: OtpVerifyInput): Promise<boolean> => {
      setIsLoading(true);
      setError(null);
      const result = await authService.verifyOtp(input);
      setIsLoading(false);
      if (result.error) {
        setError(result.error);
        return false;
      }
      setUser(result.data);
      return true;
    },
    [setUser]
  );

  const continueAsGuest = useCallback(async (): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    const result = await authService.continueAsGuest();
    setIsLoading(false);
    if (result.error) {
      setError(result.error);
      return false;
    }
    setUser(result.data);
    return true;
  }, [setUser]);

  const signInWithProvider = useCallback(
    async (provider: SocialProvider, idToken?: string, name?: string): Promise<boolean> => {
      setIsLoading(true);
      setError(null);
      const result = await authService.signInWithProvider(provider, idToken, name);
      setIsLoading(false);
      if (result.error) {
        setError(result.error);
        return false;
      }
      setUser(result.data.user);
      setNeedsProfileSetup(result.data.isNewUser);
      return true;
    },
    [setUser, setNeedsProfileSetup]
  );

  const registerWithEmail = useCallback(
    async (input: EmailRegisterInput): Promise<boolean> => {
      setIsLoading(true);
      setError(null);
      const result = await authService.registerWithEmail(input);
      setIsLoading(false);
      if (result.error) {
        setError(result.error);
        return false;
      }
      setUser(result.data);
      setNeedsProfileSetup(true);
      return true;
    },
    [setUser, setNeedsProfileSetup]
  );

  const loginWithEmail = useCallback(
    async (input: EmailLoginInput): Promise<boolean> => {
      setIsLoading(true);
      setError(null);
      const result = await authService.loginWithEmail(input);
      setIsLoading(false);
      if (result.error) {
        setError(result.error);
        return false;
      }
      setUser(result.data);
      return true;
    },
    [setUser]
  );

  const requestPasswordReset = useCallback(async (email: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    const result = await authService.requestPasswordReset(email);
    setIsLoading(false);
    if (result.error) {
      setError(result.error);
      return false;
    }
    return true;
  }, []);

  const signOut = useCallback(async (): Promise<void> => {
    await authService.logout();
    setUser(null);
  }, [setUser]);

  return {
    isLoading,
    error,
    requestOtp,
    verifyOtp,
    continueAsGuest,
    signInWithProvider,
    registerWithEmail,
    loginWithEmail,
    requestPasswordReset,
    signOut,
  };
}
