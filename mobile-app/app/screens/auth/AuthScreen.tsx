import { useCallback, useEffect, useState } from 'react';
import { Platform, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as Google from 'expo-auth-session/providers/google';
import Constants from 'expo-constants';
import * as WebBrowser from 'expo-web-browser';
import { Leaf, Mail, ShieldCheck } from 'lucide-react-native';

import { colors, radius, spacing, typography } from '@shared/tokens';

import { ERROR_MESSAGES, GENERIC_ERROR_MESSAGE } from '../../constants/MESSAGES';
import { rem } from '../../utils/rem';
import { useAuth } from '../../hooks/useAuth';
import type { SocialProvider } from '../../services/auth.service';
import { AppleLogo, GoogleLogo } from './BrandLogos';
import { LegalModal, type LegalDoc } from './LegalModal';
import { SocialButton } from './SocialButton';

// Completes the OAuth popup redirect on web.
WebBrowser.maybeCompleteAuthSession();

/** Google OAuth client IDs — created in Google Cloud Console. OAuth client IDs are public
 *  identifiers (they ship in every app bundle), so the web ID has an in-code default; .env
 *  values override it and supply the platform-specific IDs. */
const GOOGLE_CLIENT_IDS = {
  web:
    process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ??
    '1029625720359-gcqefg8fe4fgmb6miodgsr6036j6ssl3.apps.googleusercontent.com',
  ios: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
  android: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
};

/** Expo Go cannot complete Google's redirect (custom schemes unavailable) — needs a dev build. */
const IS_EXPO_GO = Constants.executionEnvironment === 'storeClient';

const GOOGLE_CONFIGURED =
  Platform.OS === 'web'
    ? Boolean(GOOGLE_CLIENT_IDS.web)
    : !IS_EXPO_GO && Boolean(Platform.OS === 'ios' ? GOOGLE_CLIENT_IDS.ios : GOOGLE_CLIENT_IDS.android);

interface AuthScreenProps {
  readonly onEmail: () => void;
}

/** Unified auth hub — every button works for both new and returning users. Google/Apple resolve
 *  sign-in vs sign-up on the provider side; email leads to a screen with both modes. There is no
 *  guest path: an account is required before reaching the homepage. */
export default function AuthScreen({ onEmail }: AuthScreenProps) {
  const { signInWithProvider, isLoading, error } = useAuth();
  const [pendingProvider, setPendingProvider] = useState<SocialProvider | null>(null);
  const [legalDoc, setLegalDoc] = useState<LegalDoc | null>(null);

  const onProvider = useCallback(
    async (provider: SocialProvider) => {
      setPendingProvider(provider);
      await signInWithProvider(provider);
      setPendingProvider(null);
    },
    [signInWithProvider]
  );

  /** Google: the real account-picker via OAuth when client IDs are configured; the development
   *  sign-in otherwise (Expo Go cannot complete Google's redirect — a dev build is required). */
  const [, googleResponse, promptGoogle] = Google.useIdTokenAuthRequest({
    clientId: GOOGLE_CLIENT_IDS.web ?? 'unconfigured.apps.googleusercontent.com',
    iosClientId: GOOGLE_CLIENT_IDS.ios,
    androidClientId: GOOGLE_CLIENT_IDS.android,
    selectAccount: true,
  });

  useEffect(() => {
    if (googleResponse?.type === 'success' && googleResponse.params.id_token) {
      setPendingProvider('google');
      void signInWithProvider('google', googleResponse.params.id_token).finally(() =>
        setPendingProvider(null)
      );
    }
  }, [googleResponse, signInWithProvider]);

  const onGoogle = useCallback(async () => {
    if (!GOOGLE_CONFIGURED) {
      await onProvider('google');
      return;
    }
    await promptGoogle();
  }, [onProvider, promptGoogle]);

  /** Apple: the real native sheet (Face ID / side-button confirm) on iOS; the development
   *  sign-in elsewhere until the Apple web flow is configured. */
  const onApple = useCallback(async () => {
    if (Platform.OS !== 'ios') {
      await onProvider('apple');
      return;
    }
    try {
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });
      if (!credential.identityToken) return;
      // Apple returns the name only on the first authorization and never in the token, so forward
      // it explicitly for the backend to store.
      const fullName = [credential.fullName?.givenName, credential.fullName?.familyName]
        .filter(Boolean)
        .join(' ')
        .trim();
      setPendingProvider('apple');
      await signInWithProvider('apple', credential.identityToken, fullName || undefined);
      setPendingProvider(null);
    } catch (caught) {
      // User dismissed the Apple sheet — not an error.
      const code = (caught as { code?: string }).code;
      if (code !== 'ERR_REQUEST_CANCELED') setPendingProvider(null);
    }
  }, [onProvider, signInWithProvider]);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        <View style={styles.hero}>
          <View style={styles.markWrap}>
            <View style={styles.mark}>
              <ShieldCheck size={40} color={colors.primary[950]} strokeWidth={1.5} />
            </View>
            <View style={styles.leafBadge}>
              <Leaf size={14} color={colors.grey[0]} strokeWidth={1.5} />
            </View>
          </View>
          <Text style={styles.title}>Welcome to YieldShield</Text>
          <Text style={styles.subtitle}>
            Sign in or create an account to save your diagnoses, chat with the AI agronomist, and get
            outbreak alerts.
          </Text>
        </View>

        <View style={styles.buttons}>
          <SocialButton
            variant="google"
            label="Continue with Google"
            leading={<GoogleLogo size={20} />}
            onPress={() => void onGoogle()}
            isLoading={isLoading && pendingProvider === 'google'}
            disabled={isLoading && pendingProvider !== 'google'}
          />
          {Platform.OS !== 'android' ? (
            <SocialButton
              variant="apple"
              label="Continue with Apple"
              leading={<AppleLogo size={20} />}
              onPress={() => void onApple()}
              isLoading={isLoading && pendingProvider === 'apple'}
              disabled={isLoading && pendingProvider !== 'apple'}
            />
          ) : null}

          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or continue with</Text>
            <View style={styles.dividerLine} />
          </View>

          <SocialButton
            variant="email"
            label="Continue with Email"
            leading={<Mail size={20} color={colors.grey[0]} strokeWidth={1.5} />}
            onPress={onEmail}
            disabled={isLoading}
          />

          {error ? (
            <Text style={styles.error} accessibilityLiveRegion="polite">
              {ERROR_MESSAGES[error.code] ?? GENERIC_ERROR_MESSAGE}
            </Text>
          ) : null}
        </View>

        <View style={styles.footer}>
          <View style={styles.termsRow}>
            <Text style={styles.terms}>By continuing you agree to our </Text>
            <Pressable
              onPress={() => setLegalDoc('terms')}
              accessibilityRole="link"
              accessibilityLabel="Read the Terms of Service"
              hitSlop={6}
            >
              <Text style={styles.termsLink}>Terms of Service</Text>
            </Pressable>
            <Text style={styles.terms}> and </Text>
            <Pressable
              onPress={() => setLegalDoc('privacy')}
              accessibilityRole="link"
              accessibilityLabel="Read the Privacy Policy"
              hitSlop={6}
            >
              <Text style={styles.termsLink}>Privacy Policy</Text>
            </Pressable>
            <Text style={styles.terms}>.</Text>
          </View>
        </View>
      </View>

      <LegalModal doc={legalDoc} onClose={() => setLegalDoc(null)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface.backgroundApp },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: 390,
    alignSelf: 'center',
    paddingHorizontal: spacing[5],
    paddingTop: spacing[16],
    paddingBottom: spacing[6],
    justifyContent: 'space-between',
  },
  hero: { alignItems: 'center', gap: spacing[3] },
  markWrap: { marginBottom: spacing[2] },
  mark: {
    width: 80,
    height: 80,
    borderRadius: radius.full,
    backgroundColor: colors.primary[500],
    alignItems: 'center',
    justifyContent: 'center',
  },
  leafBadge: {
    position: 'absolute',
    top: -2,
    right: -4,
    width: 28,
    height: 28,
    borderRadius: radius.full,
    backgroundColor: colors.success[600],
    borderWidth: 2,
    borderColor: colors.surface.backgroundApp,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { ...typography.scale.h2, fontSize: 28, lineHeight: 33, color: colors.grey[900], textAlign: 'center' },
  subtitle: { ...typography.scale.bodyMd, color: colors.grey[600], textAlign: 'center', maxWidth: 320 },
  buttons: { gap: spacing[3], paddingVertical: spacing[6] },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing[3], paddingVertical: spacing[1] },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.surface.borderDefault },
  dividerText: { ...typography.scale.bodySm, color: colors.grey[500] },
  error: { ...typography.scale.bodySm, color: colors.error[600], textAlign: 'center' },
  footer: { alignItems: 'center', gap: spacing[3] },
  termsRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', maxWidth: 320 },
  terms: {
    ...typography.scale.caption,
    fontSize: rem(0.875), // 14px
    lineHeight: rem(1.375),
    color: colors.grey[500],
    textAlign: 'center',
  },
  termsLink: {
    ...typography.scale.caption,
    fontSize: rem(0.875),
    lineHeight: rem(1.375),
    color: colors.primary[700],
    fontWeight: '600',
  },
});
