import React from 'react';
import { Platform, Text, useWindowDimensions, View } from 'react-native';

import { spacing } from '@shared/tokens';

import { FRAME_HEIGHT, styles } from './PhoneFrame.styles';

interface PhoneFrameProps {
  readonly children: React.ReactNode;
}

/**
 * Web-only presentation shell: on desktop browsers the app renders inside a phone mockup
 * (bezel, status bar with dynamic island, home indicator) so the mobile UI previews at
 * phone dimensions. On native platforms children render untouched. The frame scales down
 * to fit short browser windows; SafeAreaView is a no-op on web, so the fake status bar
 * also stands in for the real one.
 */
export function PhoneFrame({ children }: PhoneFrameProps) {
  const { height: windowHeight } = useWindowDimensions();

  if (Platform.OS !== 'web') {
    return <>{children}</>;
  }

  const scale = Math.min(1, (windowHeight - spacing[6] * 2) / FRAME_HEIGHT);

  return (
    <View style={styles.desktop}>
      <View style={[styles.bezel, { transform: [{ scale }] }]}>
        <View style={styles.screen}>
          <View style={styles.statusBar}>
            <View style={styles.statusSideLeft}>
              <Text style={styles.statusTime}>9:41</Text>
            </View>
            <View style={styles.island} />
            <View style={styles.statusSideRight}>
              <View style={styles.battery}>
                <View style={styles.batteryLevel} />
              </View>
            </View>
          </View>
          <View style={styles.content}>{children}</View>
          <View style={styles.homeIndicator} />
        </View>
      </View>
    </View>
  );
}
