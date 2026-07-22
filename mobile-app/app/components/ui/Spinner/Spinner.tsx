import { ActivityIndicator } from 'react-native';

import { colors } from '@shared/tokens';

interface SpinnerProps {
  readonly size?: 'small' | 'large';
  readonly color?: string;
  readonly accessibilityLabel?: string;
}

export function Spinner({ size = 'small', color = colors.primary[600], accessibilityLabel = 'Loading' }: SpinnerProps) {
  return <ActivityIndicator size={size} color={color} accessibilityLabel={accessibilityLabel} />;
}
