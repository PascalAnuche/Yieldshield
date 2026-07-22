import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@shared/tokens';

interface DividerProps {
  readonly spacingToken?: 'sm' | 'md' | 'lg';
}

const VERTICAL = { sm: spacing[2], md: spacing[4], lg: spacing[6] } as const;

export function Divider({ spacingToken = 'md' }: DividerProps) {
  return <View accessibilityElementsHidden importantForAccessibility="no" style={[styles.line, { marginVertical: VERTICAL[spacingToken] }]} />;
}

const styles = StyleSheet.create({
  line: { height: StyleSheet.hairlineWidth, backgroundColor: colors.grey[200] },
});
