import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

import { AccessTier, Language, UserRole } from '@shared/constants/ENUMS';
import type { AuthUser } from '@shared/types/user.types';

/**
 * Global app state — only genuinely global concerns live here: auth session, connectivity, and the
 * notification count (.agent/rules/architecture.md). Diagnosis results, chat, and form state are
 * local to their screens. `needsProfileSetup` is part of the auth session: it marks a
 * freshly-created account that must pick a language and role before reaching the tabs.
 */
interface AppState {
  readonly user: AuthUser | null;
  readonly isOffline: boolean;
  readonly notificationCount: number;
  readonly needsProfileSetup: boolean;
}

interface AppContextValue extends AppState {
  readonly language: Language;
  readonly isAuthenticated: boolean;
  setUser(user: AuthUser | null): void;
  setOffline(isOffline: boolean): void;
  setNotificationCount(count: number): void;
  setNeedsProfileSetup(needsProfileSetup: boolean): void;
  completeProfileSetup(language: Language, role: UserRole): void;
  /** Update the active language on the session user (local state; persistence is the hook's job). */
  setLanguage(language: Language): void;
  /** Reflect a tier the server has already granted, so gated UI updates without a re-login. */
  setTier(tier: AccessTier): void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { readonly children: React.ReactNode }) {
  const [user, setUserState] = useState<AuthUser | null>(null);
  const [isOffline, setOffline] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);
  const [needsProfileSetup, setNeedsProfileSetup] = useState(false);

  const setUser = useCallback((next: AuthUser | null) => {
    setUserState(next);
    if (next === null) setNeedsProfileSetup(false);
  }, []);

  const completeProfileSetup = useCallback((language: Language, role: UserRole) => {
    setUserState((current) => (current ? { ...current, language, role } : current));
    setNeedsProfileSetup(false);
  }, []);

  const setLanguage = useCallback((language: Language) => {
    setUserState((current) => (current ? { ...current, language } : current));
  }, []);

  const setTier = useCallback((tier: AccessTier) => {
    setUserState((current) => (current ? { ...current, tier } : current));
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      user,
      isOffline,
      notificationCount,
      needsProfileSetup,
      language: user?.language ?? Language.EN,
      isAuthenticated: user !== null,
      setUser,
      setOffline,
      setNotificationCount,
      setNeedsProfileSetup,
      completeProfileSetup,
      setLanguage,
      setTier,
    }),
    [
      user,
      isOffline,
      notificationCount,
      needsProfileSetup,
      setUser,
      completeProfileSetup,
      setLanguage,
      setTier,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within an AppProvider.');
  return context;
}
