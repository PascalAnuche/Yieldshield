import { useState, type ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { colors, radius, shadows, spacing, typography } from '@shared/tokens';

type SocialVariant = 'google' | 'apple' | 'email';

interface SocialButtonProps {
  readonly variant: SocialVariant;
  readonly label: string;
  readonly leading: ReactNode;
  readonly onPress: () => void;
  readonly isLoading?: boolean;
  readonly disabled?: boolean;
}

/** Provider sign-in row — 56px tall, leading brand mark, centered label. */
export function SocialButton({ variant, label, leading, onPress, isLoading = false, disabled = false }: SocialButtonProps) {
  const [pressed, setPressed] = useState(false);
  const isInteractive = !isLoading && !disabled;

  return (
    <Pressable
      onPress={() => isInteractive && onPress()}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      disabled={!isInteractive}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !isInteractive, busy: isLoading }}
      style={[styles.base, styles[variant], pressed && pressedStyles[variant]]}
    >
      {isLoading ? (
        <ActivityIndicator size="small" color={variant === 'google' ? colors.primary[600] : colors.grey[0]} />
      ) : (
        <>
          {leading}
          <Text style={[styles.label, labelStyles[variant]]} numberOfLines={1}>
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 56,
    borderRadius: radius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[3],
    paddingHorizontal: spacing[5],
    ...shadows.sm,
  },
  label: { ...typography.scale.buttonLg },
  google: { backgroundColor: colors.grey[0], borderWidth: 1, borderColor: colors.surface.borderDefault },
  apple: { backgroundColor: colors.grey[900] },
  email: { backgroundColor: colors.primary[600] },
});

const pressedStyles = StyleSheet.create({
  google: { backgroundColor: colors.grey[100] },
  apple: { backgroundColor: colors.grey[800] },
  email: { backgroundColor: colors.primary[700] },
});

const labelStyles = StyleSheet.create({
  google: { color: colors.grey[800] },
  apple: { color: colors.grey[0] },
  email: { color: colors.grey[0] },
});
