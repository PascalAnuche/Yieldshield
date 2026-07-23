/**
 * Profile hook — orchestrates the user service and global session state. Language and role changes
 * update the session immediately (so the UI reflects the choice at once) and persist to the backend
 * so they survive the next sign-in (.agent/rules/architecture.md).
 */

import { useCallback, useState } from 'react';

import { Language, UserRole } from '@shared/constants/ENUMS';
import type { ApiErrorBody } from '@shared/types/api.types';

import { userService } from '../services/user.service';
import { useAppContext } from '../store/AppContext';

interface UseProfileResult {
  readonly isSaving: boolean;
  readonly error: ApiErrorBody | null;
  /** Change the app language: instant local switch, then persisted. Returns false if saving failed. */
  changeLanguage(language: Language): Promise<boolean>;
  /** Finish first-run setup: apply language + role locally (leaves the setup gate) and persist them. */
  finishSetup(language: Language, role: UserRole): Promise<boolean>;
}

export function useProfile(): UseProfileResult {
  const { setLanguage, completeProfileSetup } = useAppContext();
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<ApiErrorBody | null>(null);

  const changeLanguage = useCallback(
    async (language: Language): Promise<boolean> => {
      setLanguage(language); // optimistic — the UI switches immediately
      setIsSaving(true);
      setError(null);
      const result = await userService.updateProfile({ language });
      setIsSaving(false);
      if (result.error) {
        setError(result.error);
        return false;
      }
      return true;
    },
    [setLanguage]
  );

  const finishSetup = useCallback(
    async (language: Language, role: UserRole): Promise<boolean> => {
      completeProfileSetup(language, role); // apply locally and leave the setup gate at once
      setIsSaving(true);
      setError(null);
      const result = await userService.updateProfile({ language, role });
      setIsSaving(false);
      if (result.error) {
        setError(result.error);
        return false;
      }
      return true;
    },
    [completeProfileSetup]
  );

  return { isSaving, error, changeLanguage, finishSetup };
}
