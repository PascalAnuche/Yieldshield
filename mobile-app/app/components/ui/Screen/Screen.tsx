import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, View, type ViewStyle } from 'react-native';

import { colors, spacing } from '@shared/tokens';

interface ScreenProps {
  readonly children: React.ReactNode;
  readonly scroll?: boolean;
  readonly contentStyle?: ViewStyle;
}

/** Standard screen frame: app background, safe-area insets (platform-rules.md), 16px side margins,
 *  390px max content width. Screens scroll vertically only — never horizontally. */
export function Screen({ children, scroll = true, contentStyle }: ScreenProps) {
  const inner = <View style={[styles.content, contentStyle]}>{children}</View>;
  return (
    <SafeAreaView style={styles.safe}>
      {scroll ? (
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {inner}
        </ScrollView>
      ) : (
        <View style={styles.scroll}>{inner}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface.backgroundApp },
  scroll: { flexGrow: 1, alignItems: 'center' },
  content: { width: '100%', maxWidth: 390, paddingHorizontal: spacing[4], paddingVertical: spacing[4], gap: spacing[4] },
});
