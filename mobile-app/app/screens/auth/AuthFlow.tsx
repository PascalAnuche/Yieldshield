import { useState } from 'react';

import OnboardingCarousel from '../onboarding/OnboardingCarousel';
import SplashScreen from '../splash/SplashScreen';
import AuthScreen from './AuthScreen';
import EmailAuthScreen from './EmailAuthScreen';

type Phase = 'splash' | 'onboarding' | 'auth' | 'email';

/**
 * Pre-auth flow: splash → 3-slide onboarding → unified auth hub → email screen.
 * Every entry point serves both new and returning users; the email screen opens on
 * sign-in with a create-account toggle. Successful auth flips
 * AppContext.isAuthenticated, and RootNavigator swaps to the tabs.
 */
export default function AuthFlow() {
  const [phase, setPhase] = useState<Phase>('splash');

  switch (phase) {
    case 'splash':
      return <SplashScreen onDone={() => setPhase('onboarding')} />;
    case 'onboarding':
      return <OnboardingCarousel onDone={() => setPhase('auth')} />;
    case 'auth':
      return <AuthScreen onEmail={() => setPhase('email')} />;
    case 'email':
      return <EmailAuthScreen initialMode="signIn" onBack={() => setPhase('auth')} />;
  }
}
