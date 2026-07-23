/**
 * Maps a DiagnosisStatus to an i18n label key and a semantic color token for status pills.
 * Status is communicated by label + color together, never color alone (accessibility.md).
 * The label key is resolved through the i18n layer so it renders in the user's language.
 */

import { DiagnosisStatus } from '@shared/constants/ENUMS';
import { colors } from '@shared/tokens';

import { diagnosisStatusKey } from './i18n';

interface StatusStyle {
  readonly labelKey: string;
  readonly color: string;
}

export function diagnosisStatusStyle(status: DiagnosisStatus): StatusStyle {
  switch (status) {
    case DiagnosisStatus.COMPLETE:
      return { labelKey: diagnosisStatusKey(status), color: colors.success[700] };
    case DiagnosisStatus.REFERRED:
      return { labelKey: diagnosisStatusKey(status), color: colors.grey[500] };
    case DiagnosisStatus.FAILED:
      return { labelKey: diagnosisStatusKey(status), color: colors.error[600] };
    case DiagnosisStatus.PENDING:
    default:
      return { labelKey: diagnosisStatusKey(status), color: colors.secondary[600] };
  }
}
