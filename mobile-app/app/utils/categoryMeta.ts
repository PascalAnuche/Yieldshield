/**
 * Per-category presentation metadata shared by the Home shortcuts, the Diagnose category picker,
 * and History rows so the icon and example species stay consistent everywhere.
 * Categories themselves are the canonical ENUMS values (.agent/rules/code-style.md).
 */

import { Bird, Cat, Fish, Sprout, Wheat, type LucideIcon } from 'lucide-react-native';

import { DiagnosisCategory } from '@shared/constants/ENUMS';

interface CategoryMeta {
  readonly icon: LucideIcon;
  /** i18n key for the localized category label. */
  readonly labelKey: string;
  /** i18n key for the localized example-species hint shown under the category name. */
  readonly examplesKey: string;
}

export const CATEGORY_META: Record<DiagnosisCategory, CategoryMeta> = {
  [DiagnosisCategory.CROP]: { icon: Wheat, labelKey: 'category.crop', examplesKey: 'category.crop.examples' },
  [DiagnosisCategory.LIVESTOCK]: { icon: Bird, labelKey: 'category.livestock', examplesKey: 'category.livestock.examples' },
  // Fish is not a selectable top-level category (it sits under Livestock in the UI), but the meta
  // stays so existing fish-categorised records keep rendering with the right icon and label.
  [DiagnosisCategory.FISH]: { icon: Fish, labelKey: 'category.fish', examplesKey: 'category.fish.examples' },
  [DiagnosisCategory.PET]: { icon: Cat, labelKey: 'category.pet', examplesKey: 'category.pet.examples' },
  [DiagnosisCategory.PLANT]: { icon: Sprout, labelKey: 'category.plant', examplesKey: 'category.plant.examples' },
};

/** Categories offered in pickers and filters — fish issues are diagnosed under Livestock. */
export const CATEGORIES: readonly DiagnosisCategory[] = [
  DiagnosisCategory.CROP,
  DiagnosisCategory.LIVESTOCK,
  DiagnosisCategory.PET,
  DiagnosisCategory.PLANT,
];
