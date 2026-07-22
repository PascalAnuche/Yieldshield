import { StyleSheet, Text, View } from 'react-native';
import { AlertTriangle } from 'lucide-react-native';

import { Language } from '@shared/constants/ENUMS';
import { colors, spacing, typography } from '@shared/tokens';

import { Card } from '../../ui/Card/Card';
import { Icon } from '../../ui/Icon/Icon';
import { translate } from '../../../utils/i18n';

interface ExpertReferralProps {
  readonly language?: Language;
}

/** Shown when confidence is below the specialist threshold (spec §3.3). Combines icon + text — not
 *  color alone (accessibility.md). */
export function ExpertReferral({ language = Language.EN }: ExpertReferralProps) {
  return (
    <Card type="error">
      <View style={styles.header}>
        <Icon icon={AlertTriangle} size="md" color={colors.error[600]} accessibilityLabel="Warning" />
        <Text style={styles.title}>{translate(language, 'expert.title')}</Text>
      </View>
      <Text style={styles.body}>{translate(language, 'expert.body')}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing[2], marginBottom: spacing[2] },
  title: { ...typography.scale.h4, color: colors.error[700], flexShrink: 1 },
  body: { ...typography.scale.bodyMd, color: colors.grey[700] },
});
