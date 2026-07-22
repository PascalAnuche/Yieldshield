import { StyleSheet } from 'react-native';

import { colors, radius, shadows, spacing, typography } from '@shared/tokens';

/**
 * Device mockup geometry — iPhone-class logical points, matching the 390px content width
 * in Screen.styles. These are dimensions of the simulated hardware, not design tokens.
 * The frame only renders on web (see PhoneFrame.tsx), so web-only tokens are permitted.
 */
export const SCREEN_WIDTH = 390;
export const SCREEN_HEIGHT = 844;
const BEZEL = 12;
const SCREEN_RADIUS = 36;
const STATUS_BAR_HEIGHT = 44;
const ISLAND_WIDTH = 118;
const ISLAND_HEIGHT = 30;
const BATTERY_WIDTH = 25;
const BATTERY_HEIGHT = 12;
const HOME_INDICATOR_WIDTH = 134;
const HOME_INDICATOR_HEIGHT = 5;

export const FRAME_HEIGHT = SCREEN_HEIGHT + BEZEL * 2;

export const styles = StyleSheet.create({
  desktop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.grey[100],
  },
  bezel: {
    padding: BEZEL,
    borderRadius: SCREEN_RADIUS + BEZEL,
    backgroundColor: colors.grey[900],
    ...shadows['2xl'],
  },
  screen: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    borderRadius: SCREEN_RADIUS,
    backgroundColor: colors.surface.backgroundApp,
    overflow: 'hidden',
  },
  statusBar: {
    height: STATUS_BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[6],
    backgroundColor: colors.surface.backgroundApp,
  },
  statusSideLeft: {
    flex: 1,
  },
  statusSideRight: {
    flex: 1,
    alignItems: 'flex-end',
  },
  statusTime: {
    ...typography.scale.titleSm,
    color: colors.grey[900],
  },
  island: {
    width: ISLAND_WIDTH,
    height: ISLAND_HEIGHT,
    borderRadius: radius.full,
    backgroundColor: colors.grey[900],
  },
  battery: {
    width: BATTERY_WIDTH,
    height: BATTERY_HEIGHT,
    borderRadius: radius.xs,
    borderWidth: 1,
    borderColor: colors.grey[400],
    padding: 2,
  },
  batteryLevel: {
    flex: 1,
    width: '65%',
    borderRadius: radius.full,
    backgroundColor: colors.grey[900],
  },
  content: {
    flex: 1,
  },
  homeIndicator: {
    position: 'absolute',
    bottom: spacing[2],
    left: '50%',
    marginLeft: -HOME_INDICATOR_WIDTH / 2,
    width: HOME_INDICATOR_WIDTH,
    height: HOME_INDICATOR_HEIGHT,
    borderRadius: radius.full,
    backgroundColor: colors.grey[900],
  },
});
