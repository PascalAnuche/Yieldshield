import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Bird, Cat, ChevronLeft, Fish, Sprout, Stethoscope, Wheat, type LucideIcon } from 'lucide-react-native';

import { UserRole } from '@shared/constants/ENUMS';
import { colors, iconSize, radius, shadows, spacing, typography } from '@shared/tokens';

import { Button } from '../../components/ui/Button/Button';
import { Screen } from '../../components/ui/Screen/Screen';
import { rem } from '../../utils/rem';
import { SetupProgress } from './SetupProgress';

interface RoleScreenProps {
  readonly onBack: () => void;
  readonly onContinue: (role: UserRole) => void;
}

interface RoleOption {
  readonly role: UserRole;
  readonly label: string;
  readonly hint: string;
  readonly icon: LucideIcon;
}

const ROLES: readonly RoleOption[] = [
  { role: UserRole.FARMER, label: 'Farmer', hint: 'Crops & harvests', icon: Wheat },
  { role: UserRole.ANIMAL_REARER, label: 'Animal Rearer', hint: 'Cattle, goats & poultry', icon: Bird },
  { role: UserRole.VET, label: 'Vet Doctor', hint: 'Animal health expert', icon: Stethoscope },
  { role: UserRole.PLANT_OWNER, label: 'Plant Owner', hint: 'Garden & houseplants', icon: Sprout },
  { role: UserRole.PET_OWNER, label: 'Pet Owner', hint: 'Dogs, cats & more', icon: Cat },
  { role: UserRole.FISH_FARMER, label: 'Fish Farmer', hint: 'Ponds & aquaculture', icon: Fish },
];

/**
 * Second post-signup step: pick the role that fits best. The choice tailors default
 * diagnosis categories, tips, and alerts across the app.
 */
export default function RoleScreen({ onBack, onContinue }: RoleScreenProps) {
  const [selected, setSelected] = useState<UserRole | null>(null);

  return (
    <Screen>
      <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="Go back" hitSlop={8} style={styles.back}>
        <ChevronLeft size={iconSize.sm} color={colors.grey[700]} strokeWidth={1.5} />
        <Text style={styles.backLabel}>Back</Text>
      </Pressable>

      <SetupProgress step={2} />

      <View style={styles.header}>
        <Text style={styles.title}>Who are you?</Text>
        <Text style={styles.subtitle}>Tap the one that fits you best — we’ll tailor diagnoses and tips to it.</Text>
      </View>

      <View style={styles.grid} accessibilityRole="radiogroup">
        {ROLES.map((option) => {
          const isSelected = option.role === selected;
          const IconComponent = option.icon;
          return (
            <Pressable
              key={option.role}
              onPress={() => setSelected(option.role)}
              accessibilityRole="radio"
              accessibilityLabel={option.label}
              accessibilityState={{ selected: isSelected }}
              style={[styles.card, isSelected && styles.cardSelected]}
            >
              <View style={[styles.radio, isSelected && styles.radioSelected]}>
                {isSelected ? <View style={styles.radioDot} /> : null}
              </View>
              <View style={[styles.iconCircle, isSelected && styles.iconCircleSelected]}>
                <IconComponent
                  size={iconSize.md}
                  color={isSelected ? colors.grey[0] : colors.grey[600]}
                  strokeWidth={1.5}
                />
              </View>
              <Text style={styles.cardLabel}>{option.label}</Text>
              <Text style={styles.cardHint}>{option.hint}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.footer}>
        <Button
          label={selected ? 'Continue' : 'Pick a role to continue'}
          onPress={() => {
            if (selected) onContinue(selected);
          }}
          disabled={selected === null}
          size="lg"
          fullWidth
        />
        <Text style={styles.hint}>You can update your role anytime in your Profile.</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1],
    alignSelf: 'flex-start',
    paddingVertical: spacing[2],
  },
  backLabel: { ...typography.scale.buttonMd, color: colors.grey[700] },
  header: { gap: spacing[2], paddingTop: spacing[4], paddingBottom: spacing[2] },
  title: { ...typography.scale.h2, color: colors.grey[900] },
  subtitle: { ...typography.scale.bodyMd, color: colors.grey[600] },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[3],
    paddingTop: spacing[2],
  },
  card: {
    flexBasis: '46%',
    flexGrow: 1,
    alignItems: 'center',
    gap: spacing[1],
    paddingVertical: spacing[5],
    paddingHorizontal: spacing[3],
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.grey[200],
    backgroundColor: colors.surface.backgroundCard,
    ...shadows.sm,
  },
  cardSelected: {
    borderColor: colors.primary[600],
    backgroundColor: colors.surface.backgroundCard,
    ...shadows.amberCard,
  },
  radio: {
    position: 'absolute',
    top: spacing[3],
    right: spacing[3],
    width: 18,
    height: 18,
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: colors.grey[300],
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: { borderColor: colors.primary[600] },
  radioDot: {
    width: 8,
    height: 8,
    borderRadius: radius.full,
    backgroundColor: colors.primary[600],
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: radius.full,
    backgroundColor: colors.grey[100],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing[2],
  },
  iconCircleSelected: { backgroundColor: colors.primary[500] },
  cardLabel: { ...typography.scale.titleSm, color: colors.grey[900], textAlign: 'center' },
  cardHint: { ...typography.scale.caption, color: colors.grey[500], textAlign: 'center' },
  footer: { gap: spacing[5], paddingTop: spacing[4] },
  hint: {
    ...typography.scale.caption,
    fontSize: rem(0.75), // 12px
    lineHeight: rem(1.125),
    color: colors.grey[500],
    textAlign: 'center',
  },
});
