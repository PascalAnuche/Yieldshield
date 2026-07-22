import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, Text, type GestureResponderEvent } from 'react-native';

import { colors } from '@shared/tokens';

import { Icon, type IconComponent } from '../Icon/Icon';
import { styles } from './Button.styles';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';
type ButtonSize = 'lg' | 'md' | 'sm';

interface ButtonProps {
  readonly label: string;
  readonly onPress: () => void;
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly icon?: IconComponent;
  readonly isLoading?: boolean;
  readonly disabled?: boolean;
  readonly fullWidth?: boolean;
}

const LABEL_COLOR_STYLE = {
  primary: styles.labelPrimary,
  secondary: styles.labelSecondary,
  ghost: styles.labelGhost,
  destructive: styles.labelDestructive,
} as const;

const LABEL_SIZE_STYLE = {
  lg: styles.label_lg,
  md: styles.label_md,
  sm: styles.label_sm,
} as const;

const ICON_COLOR: Record<ButtonVariant, string> = {
  primary: colors.grey[0],
  secondary: colors.primary[600],
  ghost: colors.grey[700],
  destructive: colors.grey[0],
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  isLoading = false,
  disabled = false,
  fullWidth = false,
}: ButtonProps) {
  const [pressed, setPressed] = useState(false);
  const [focused, setFocused] = useState(false);
  const isInteractive = !isLoading && !disabled;

  const handlePress = useCallback(
    (_event: GestureResponderEvent) => {
      if (isInteractive) onPress();
    },
    [isInteractive, onPress]
  );

  const spinnerColor = variant === 'primary' || variant === 'destructive' ? colors.grey[0] : colors.primary[600];
  const labelStyle = disabled ? styles.labelDisabled : LABEL_COLOR_STYLE[variant];
  const iconColor = disabled ? colors.grey[400] : ICON_COLOR[variant];

  return (
    <Pressable
      onPress={handlePress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      disabled={!isInteractive}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !isInteractive, busy: isLoading }}
      style={[
        styles.base,
        styles[size],
        disabled ? styles.disabled : styles[variant],
        pressed && variant === 'primary' && styles.pressedPrimary,
        pressed && variant === 'destructive' && styles.pressedDestructive,
        pressed && (variant === 'secondary' || variant === 'ghost') && styles.pressedOutline,
        focused && styles.focused,
        fullWidth && styles.fullWidth,
      ]}
    >
      {isLoading ? (
        <ActivityIndicator size="small" color={spinnerColor} />
      ) : (
        <>
          {icon ? <Icon icon={icon} size="sm" color={iconColor} /> : null}
          <Text style={[LABEL_SIZE_STYLE[size], labelStyle]} numberOfLines={1}>
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}
