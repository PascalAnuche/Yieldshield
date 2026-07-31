import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '@shared/tokens';

import { Button } from '../Button/Button';
import { Icon, type IconComponent } from '../Icon/Icon';

interface EmptyStateProps {
  readonly icon: IconComponent;
  readonly headline: string;
  /** Optional supporting sentence. Omit where the headline already says everything. */
  readonly body?: string;
  /** Optional primary action. When omitted, the empty state is just the centred icon + text. */
  readonly actionLabel?: string;
  readonly onAction?: () => void;
}

/** Empty states are invitations to act (component-rules.md): icon + headline, optionally a
 *  sentence and a primary action. */
export function EmptyState({ icon, headline, body, actionLabel, onAction }: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <Icon icon={icon} size="xl" color={colors.grey[300]} />
      <Text style={styles.headline}>{headline}</Text>
      {body ? <Text style={styles.body}>{body}</Text> : null}
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} variant="primary" size="md" fullWidth />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  // Fills the space its screen gives it (the screen's content grows) and centres the cluster,
  // so the empty state sits in the middle of the page rather than stuck at the top.
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing[6], gap: spacing[3] },
  headline: { ...typography.scale.h4, color: colors.grey[800], textAlign: 'center' },
  body: { ...typography.scale.bodyMd, color: colors.grey[500], textAlign: 'center' },
});
