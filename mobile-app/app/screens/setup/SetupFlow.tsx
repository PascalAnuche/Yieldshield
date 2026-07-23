import { useState } from 'react';

import { Language } from '@shared/constants/ENUMS';

import { useProfile } from '../../hooks/useProfile';
import { useAppContext } from '../../store/AppContext';
import LanguageScreen from './LanguageScreen';
import RoleScreen from './RoleScreen';

type Phase = 'language' | 'role';

/**
 * Post-signup setup: language → role. Shown once, right after an account is created and
 * before the tabs (RootNavigator gates on AppContext.needsProfileSetup). Completing the
 * flow writes both choices onto the session user and persists them to the backend.
 */
export default function SetupFlow() {
  const { user } = useAppContext();
  const { finishSetup } = useProfile();
  const [phase, setPhase] = useState<Phase>('language');
  const [language, setLanguage] = useState<Language>(Language.EN);

  if (phase === 'language') {
    return (
      <LanguageScreen
        userName={user?.name ?? null}
        initialLanguage={language}
        onContinue={(next) => {
          setLanguage(next);
          setPhase('role');
        }}
      />
    );
  }

  return (
    <RoleScreen
      language={language}
      onBack={() => setPhase('language')}
      onContinue={(role) => void finishSetup(language, role)}
    />
  );
}
