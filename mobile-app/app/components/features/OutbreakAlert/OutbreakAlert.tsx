import { StyleSheet, Text, View } from 'react-native';
import { ShieldAlert } from 'lucide-react-native';

import { colors, radius, spacing, typography } from '@shared/tokens';

import { Icon } from '../../ui/Icon/Icon';

interface OutbreakAlertProps {
  readonly message: string;
}

export function OutbreakAlert({ message }: OutbreakAlertProps) {
  return (
    <View style={styles.banner} accessible accessibilityRole="alert" accessibilityLabel={message}>
      <Icon icon={ShieldAlert} size="md" color={colors.error[600]} />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    padding: spacing[3],
    borderRadius: radius.md,
    backgroundColor: colors.error[50],
    borderWidth: 1,
    borderColor: colors.error[200],
  },
  text: { ...typography.scale.bodyMd, color: colors.error[700], flex: 1 },
});
