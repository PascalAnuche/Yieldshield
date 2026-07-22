/**
 * Maps a DiagnosisStatus to a short label and a semantic color token for status pills.
 * Status is communicated by label + color together, never color alone (accessibility.md).
 */

import { DiagnosisStatus } from '@shared/constants/ENUMS';
import { colors } from '@shared/tokens';

interface StatusStyle {
  readonly label: string;
  readonly color: string;
}

export function diagnosisStatusStyle(status: DiagnosisStatus): StatusStyle {
  switch (status) {
    case DiagnosisStatus.COMPLETE:
      return { label: 'Resolved', color: colors.success[700] };
    case DiagnosisStatus.REFERRED:
      return { label: 'Referred', color: colors.grey[500] };
    case DiagnosisStatus.FAILED:
      return { label: 'Failed', color: colors.error[600] };
    case DiagnosisStatus.PENDING:
    default:
      return { label: 'In progress', color: colors.secondary[600] };
  }
}
