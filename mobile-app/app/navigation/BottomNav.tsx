import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Camera, Clock, Home, MessageCircle, Settings, type LucideIcon } from 'lucide-react-native';

import { colors, radius, shadows, spacing, typography } from '@shared/tokens';

import { Icon } from '../components/ui/Icon/Icon';
import { useAppContext } from '../store/AppContext';
import { translate } from '../utils/i18n';
import { TabRoute } from '../types/navigation.types';

interface BottomNavProps {
  /** Active tab, or null when a stack page is open so no tab reads as selected. */
  readonly active: TabRoute | null;
  /** True while the diagnose flow is open, so the centre label reads active like a tab. */
  readonly diagnoseActive?: boolean;
  readonly onChange: (tab: TabRoute) => void;
  readonly onDiagnose: () => void;
}

interface TabConfig {
  readonly route: TabRoute;
  readonly labelKey: string;
  readonly icon: LucideIcon;
}

// Two tabs sit on each side of the raised centre Diagnose action, matching the design layout.
const LEFT_TABS: readonly TabConfig[] = [
  { route: TabRoute.HOME, labelKey: 'nav.home', icon: Home },
  { route: TabRoute.HISTORY, labelKey: 'nav.history', icon: Clock },
];
const RIGHT_TABS: readonly TabConfig[] = [
  { route: TabRoute.CHAT, labelKey: 'nav.chat', icon: MessageCircle },
  { route: TabRoute.SETTINGS, labelKey: 'nav.settings', icon: Settings },
];

/** Four labelled tabs plus a raised centre Diagnose button (component-rules.md: every tab keeps a
 *  visible label; active tab uses primary-600, inactive grey-400). */
export function BottomNav({ active, diagnoseActive = false, onChange, onDiagnose }: BottomNavProps) {
  const { language } = useAppContext();
  const diagnoseColor = diagnoseActive ? colors.primary[600] : colors.grey[400];

  const renderTab = (tab: TabConfig) => {
    const isActive = tab.route === active;
    const color = isActive ? colors.primary[600] : colors.grey[400];
    const label = translate(language, tab.labelKey);
    return (
      <Pressable
        key={tab.route}
        onPress={() => onChange(tab.route)}
        accessibilityRole="tab"
        accessibilityState={{ selected: isActive }}
        accessibilityLabel={label}
        style={styles.tab}
      >
        <Icon icon={tab.icon} size="md" color={color} />
        <Text style={[styles.label, { color }]}>{label}</Text>
      </Pressable>
    );
  };

  return (
    <View style={styles.bar} accessibilityRole="tablist" accessibilityLabel="Main navigation">
      {LEFT_TABS.map(renderTab)}

      <Pressable
        onPress={onDiagnose}
        accessibilityRole="button"
        accessibilityLabel={translate(language, 'diagnose.title')}
        style={styles.fabSlot}
      >
        <View style={styles.fab}>
          <Icon icon={Camera} size="md" color={colors.grey[0]} />
        </View>
        <Text style={[styles.fabLabel, { color: diagnoseColor }]}>{translate(language, 'diagnose.title')}</Text>
      </Pressable>

      {RIGHT_TABS.map(renderTab)}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    paddingTop: spacing[2],
    paddingBottom: spacing[4],
    paddingHorizontal: spacing[2],
    backgroundColor: colors.surface.backgroundCard,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.grey[200],
    ...shadows.sm,
  },
  tab: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'flex-end', gap: spacing[1] },
  label: { ...typography.scale.tagSm },

  fabSlot: { flex: 1, alignItems: 'center', gap: spacing[1], marginTop: -spacing[5] },
  fab: {
    width: 58,
    height: 58,
    borderRadius: radius.xl,
    backgroundColor: colors.primary[600],
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.amberCard,
  },
  fabLabel: { ...typography.scale.tagSm, color: colors.primary[600] },
});
