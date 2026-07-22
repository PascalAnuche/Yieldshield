import { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Check, ChevronLeft } from 'lucide-react-native';

import { ApiErrorCode } from '@shared/constants/ERROR_CODES';
import { colors, radius, spacing, typography } from '@shared/tokens';

import { Button } from '../../components/ui/Button/Button';
import { Input } from '../../components/ui/Input/Input';
import { Screen } from '../../components/ui/Screen/Screen';
import { GENERIC_ERROR_MESSAGE } from '../../constants/MESSAGES';
import { rem } from '../../utils/rem';
import { useAuth } from '../../hooks/useAuth';
import { LegalModal, type LegalDoc } from './LegalModal';

export type EmailAuthMode = 'signIn' | 'signUp';

interface EmailAuthScreenProps {
  readonly initialMode: EmailAuthMode;
  readonly onBack: () => void;
}

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;
const PHONE_PATTERN = /^\+?[0-9][0-9\s-]{7,14}$/;
const MIN_PASSWORD_LENGTH = 8;

const COPY: Record<EmailAuthMode, { title: string; subtitle: string; submit: string }> = {
  signIn: {
    title: 'Welcome back',
    subtitle: 'Sign in to pick up right where you left off.',
    submit: 'Sign in',
  },
  signUp: {
    title: 'Create your account',
    subtitle: 'Your diagnoses, chats, and alerts — saved and synced.',
    submit: 'Create account',
  },
};

/** Email/phone auth: sign-in and sign-up in one screen, switched by the footer toggle. From the
 *  create-account view, Back returns to sign-in; from sign-in, Back returns to the auth hub. */
export default function EmailAuthScreen({ initialMode, onBack }: EmailAuthScreenProps) {
  const { registerWithEmail, loginWithEmail, requestPasswordReset, isLoading, error } = useAuth();

  const [mode, setMode] = useState<EmailAuthMode>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [legalDoc, setLegalDoc] = useState<LegalDoc | null>(null);

  const isSignUp = mode === 'signUp';
  const copy = COPY[mode];

  const checks = useMemo(
    () => ({
      length: password.length >= MIN_PASSWORD_LENGTH,
      number: /\d/.test(password),
      capital: /^[A-Z]/.test(password),
      symbol: /[^A-Za-z0-9\s]/.test(password),
    }),
    [password]
  );
  const passwordValid = checks.length && checks.number && checks.capital && checks.symbol;

  const cleanEmail = email.trim();
  const cleanPhone = phone.trim();
  const emailValid = EMAIL_PATTERN.test(cleanEmail);
  const phoneValid = PHONE_PATTERN.test(cleanPhone);
  const nameError = submitted && isSignUp && name.trim().length < 2 ? 'Enter your full name.' : undefined;
  const emailError = submitted && !emailValid ? 'Enter a valid email address.' : undefined;
  const phoneError = submitted && isSignUp && !phoneValid ? 'Enter a valid phone number.' : undefined;
  const passwordError = submitted
    ? isSignUp && !passwordValid
      ? 'Password must be 8+ characters, start with a capital letter, and include a number and a special character.'
      : !isSignUp && password.length === 0
        ? 'Enter your password.'
        : undefined
    : undefined;

  const switchMode = useCallback((next: EmailAuthMode) => {
    setMode(next);
    setSubmitted(false);
    setResetSent(false);
  }, []);

  // From create-account, Back steps to sign-in; only sign-in leaves for the auth hub.
  const handleBack = useCallback(() => {
    if (isSignUp) switchMode('signIn');
    else onBack();
  }, [isSignUp, switchMode, onBack]);

  const onForgotPassword = useCallback(async () => {
    if (!emailValid) {
      setSubmitted(true);
      return;
    }
    const ok = await requestPasswordReset(cleanEmail.toLowerCase());
    if (ok) setResetSent(true);
  }, [requestPasswordReset, cleanEmail, emailValid]);

  const onSubmit = useCallback(async () => {
    setSubmitted(true);
    const account = cleanEmail.toLowerCase();
    if (isSignUp) {
      const valid = name.trim().length >= 2 && emailValid && phoneValid && passwordValid;
      if (!valid) return;
      await registerWithEmail({ name: name.trim(), email: account, phone: cleanPhone, password });
    } else {
      if (!emailValid || password.length === 0) return;
      await loginWithEmail({ email: account, password });
    }
  }, [isSignUp, name, cleanEmail, cleanPhone, password, emailValid, phoneValid, passwordValid, registerWithEmail, loginWithEmail]);

  return (
    <View style={styles.root}>
      <Screen contentStyle={styles.screenContent}>
        <Pressable onPress={handleBack} accessibilityRole="button" accessibilityLabel="Go back" hitSlop={8} style={styles.back}>
        <ChevronLeft size={20} color={colors.grey[700]} strokeWidth={1.5} />
        <Text style={styles.backLabel}>Back</Text>
      </Pressable>

      <View style={styles.header}>
        <Text style={styles.title}>{copy.title}</Text>
        <Text style={styles.subtitle}>{copy.subtitle}</Text>
      </View>

      <View style={styles.form}>
        {isSignUp ? (
          <Input
            label="Full name"
            value={name}
            onChangeText={setName}
            placeholder="Amina Yusuf"
            autoComplete="name"
            autoCapitalize="words"
            errorText={nameError}
          />
        ) : null}
        {isSignUp ? (
          <View style={styles.fieldRow}>
            <View style={styles.fieldHalf}>
              <Input
                label="Email"
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                keyboardType="email-address"
                autoComplete="email"
                autoCapitalize="none"
                errorText={emailError}
              />
            </View>
            <View style={styles.fieldHalf}>
              <Input
                label="Phone number"
                value={phone}
                onChangeText={setPhone}
                placeholder="0803 123 4567"
                keyboardType="phone-pad"
                autoComplete="tel"
                autoCapitalize="none"
                errorText={phoneError}
              />
            </View>
          </View>
        ) : (
          <Input
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoComplete="email"
            autoCapitalize="none"
            errorText={emailError}
          />
        )}
        <Input
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder={isSignUp ? 'At least 8 characters' : 'Your password'}
          autoComplete="password"
          autoCapitalize="none"
          secureTextEntry
          errorText={passwordError}
        />

        {isSignUp ? (
          <View style={styles.checklist}>
            <Requirement met={checks.length} label={`At least ${MIN_PASSWORD_LENGTH} characters`} />
            <Requirement met={checks.capital} label="Starts with a capital letter" />
            <Requirement met={checks.number} label="Contains a number" />
            <Requirement met={checks.symbol} label="Contains a special character" />
          </View>
        ) : (
          <View style={styles.forgotRow}>
            <View style={styles.optionsRow}>
              <Pressable
                onPress={() => setRememberMe((current) => !current)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: rememberMe }}
                accessibilityLabel="Remember me"
                hitSlop={8}
                style={styles.remember}
              >
                <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
                  {rememberMe ? <Check size={12} color={colors.grey[0]} strokeWidth={2.5} /> : null}
                </View>
                <Text style={styles.rememberLabel}>Remember me</Text>
              </Pressable>
              <Pressable
                onPress={onForgotPassword}
                accessibilityRole="button"
                accessibilityLabel="Forgot password"
                hitSlop={8}
                style={styles.forgotHit}
              >
                <Text style={styles.forgot}>Forgot password?</Text>
              </Pressable>
            </View>
            {resetSent ? (
              <Text style={styles.resetSent} accessibilityLiveRegion="polite">
                If that account exists, a reset link is on its way.
              </Text>
            ) : null}
          </View>
        )}

        <Button label={copy.submit} onPress={onSubmit} isLoading={isLoading} size="lg" fullWidth />

        {error ? (
          <Text style={styles.serverError} accessibilityLiveRegion="polite">
            {error.code === ApiErrorCode.UNAUTHENTICATED
              ? 'No account found with those details. Check them, or create an account below.'
              : GENERIC_ERROR_MESSAGE}
          </Text>
        ) : null}

        <View style={styles.switchRow}>
          {isSignUp ? (
            <>
              <Text style={styles.switchHint}>Already have an account?</Text>
              <Pressable onPress={() => switchMode('signIn')} accessibilityRole="button" hitSlop={8}>
                <Text style={styles.switchAction}>Sign in</Text>
              </Pressable>
            </>
          ) : (
            <>
              <Text style={styles.switchHint}>New to YieldShield?</Text>
              <Pressable onPress={() => switchMode('signUp')} accessibilityRole="button" hitSlop={8}>
                <Text style={styles.switchAction}>Create account</Text>
              </Pressable>
            </>
          )}
        </View>

        {isSignUp ? (
          <View style={styles.termsRow}>
            <Text style={styles.terms}>By creating an account you agree to our </Text>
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
        ) : null}
      </View>
      </Screen>

      <LegalModal doc={legalDoc} onClose={() => setLegalDoc(null)} />
    </View>
  );
}

function Requirement({ met, label }: { readonly met: boolean; readonly label: string }) {
  return (
    <View style={styles.requirement}>
      <View style={[styles.checkDot, met && styles.checkDotMet]}>
        <Check size={12} color={met ? colors.grey[0] : colors.grey[400]} strokeWidth={2} />
      </View>
      <Text style={[styles.requirementLabel, met && styles.requirementMet]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // Root wraps the scrollable Screen so the legal sheet can overlay the whole viewport.
  root: { flex: 1 },
  // The content stretches to the full screen height so the legal footer can pin to the bottom.
  screenContent: { flexGrow: 1 },
  back: { flexDirection: 'row', alignItems: 'center', gap: spacing[1], alignSelf: 'flex-start', paddingVertical: spacing[2] },
  backLabel: { ...typography.scale.buttonMd, color: colors.grey[700] },
  header: { gap: spacing[2], paddingBottom: spacing[2] },
  title: { ...typography.scale.h2, color: colors.grey[900] },
  subtitle: { ...typography.scale.bodyMd, color: colors.grey[600] },
  form: { gap: spacing[4], flexGrow: 1 },
  fieldRow: { flexDirection: 'row', gap: spacing[3], alignItems: 'flex-start' },
  // minWidth 0 lets each column shrink below its content so long values truncate, not overflow.
  fieldHalf: { flex: 1, minWidth: 0 },
  checklist: { gap: spacing[2] },
  requirement: { flexDirection: 'row', alignItems: 'center', gap: spacing[2] },
  checkDot: {
    width: 20,
    height: 20,
    borderRadius: radius.full,
    backgroundColor: colors.grey[100],
    borderWidth: 1,
    borderColor: colors.grey[300],
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkDotMet: { backgroundColor: colors.success[600], borderColor: colors.success[600] },
  requirementLabel: { ...typography.scale.bodySm, color: colors.grey[500] },
  requirementMet: { color: colors.success[700] },
  forgotRow: { gap: spacing[2], marginBottom: spacing[2] },
  optionsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  // Thumb rule: both controls in the row present at least a 44px-tall touch target.
  remember: { flexDirection: 'row', alignItems: 'center', gap: spacing[2], minHeight: 44 },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 2,
    borderWidth: 1.5,
    borderColor: colors.grey[300],
    backgroundColor: colors.surface.backgroundCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: { backgroundColor: colors.primary[600], borderColor: colors.primary[600] },
  rememberLabel: { ...typography.scale.bodyMd, color: colors.grey[700] },
  forgotHit: { minHeight: 44, justifyContent: 'center' },
  forgot: { ...typography.scale.buttonMd, color: colors.primary[700] },
  resetSent: { ...typography.scale.bodySm, color: colors.success[700] },
  serverError: { ...typography.scale.bodySm, color: colors.error[600], textAlign: 'center' },
  switchRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: spacing[2], paddingTop: spacing[2] },
  switchHint: { ...typography.scale.bodyMd, color: colors.grey[600] },
  switchAction: { ...typography.scale.buttonMd, color: colors.primary[700] },
  // Matches the auth-hub footer: 14px (rem-based) with brand-colored tappable links, pinned to
  // the bottom of the screen (marginTop auto pushes the row past the flexible form space).
  termsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    maxWidth: 320,
    marginTop: 'auto',
    paddingTop: spacing[4],
    marginBottom: spacing[4],
  },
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
