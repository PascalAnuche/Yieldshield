import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '@shared/tokens';

import { Button } from '../Button/Button';
import { Icon, type IconComponent } from '../Icon/Icon';

interface EmptyStateProps {
  readonly icon: IconComponent;
  readonly headline: string;
  readonly body: string;
  readonly actionLabel: string;
  readonly onAction: () => void;
}

/** Empty states are invitations to act, never dead ends (component-rules.md): icon + headline +
 *  one sentence + one primary action. */
export function EmptyState({ icon, headline, body, actionLabel, onAction }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <Icon icon={icon} size="xl" color={colors.grey[300]} />
      <Text style={styles.headline}>{headline}</Text>
      <Text style={styles.body}>{body}</Text>
      <Button label={actionLabel} onPress={onAction} variant="primary" size="md" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center', padding: spacing[6], gap: spacing[3] },
  headline: { ...typography.scale.h4, color: colors.grey[800], textAlign: 'center' },
  body: { ...typography.scale.bodyMd, color: colors.grey[500], textAlign: 'center' },
});
