import { StyleSheet, Text, View } from 'react-native';
import { WifiOff } from 'lucide-react-native';

import { Language } from '@shared/constants/ENUMS';
import { colors, spacing, typography } from '@shared/tokens';

import { Icon } from '../../ui/Icon/Icon';
import { translate } from '../../../utils/i18n';

interface OfflineBannerProps {
  readonly language?: Language;
}

/** Offline state is communicated visually — never a broken/blank UI (.agent/rules/accessibility.md,
 *  platform-rules.md): warning-100 background, warning-700 text, WifiOff icon, below the nav bar. */
export function OfflineBanner({ language = Language.EN }: OfflineBannerProps) {
  return (
    <View style={styles.banner} accessible accessibilityRole="alert">
      <Icon icon={WifiOff} size="sm" color={colors.warning[700]} />
      <Text style={styles.text}>{translate(language, 'offline.banner')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[4],
    backgroundColor: colors.warning[100],
  },
  text: { ...typography.scale.bodySm, color: colors.warning[700], flex: 1 },
});
