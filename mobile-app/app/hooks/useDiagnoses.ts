/**
 * Diagnoses hook — lists history and submits new diagnoses. Owns its local list/loading state;
 * global state is not used for diagnosis data (.agent/rules/architecture.md).
 */

import { useCallback, useState } from 'react';

import type { ApiErrorBody, ServiceResult } from '@shared/types/api.types';
import type { Diagnosis, DiagnosisSummary } from '@shared/types/diagnosis.types';
import type { CreateDiagnosisInput } from '@shared/validation/diagnosis.validation';

import { diagnosisService } from '../services/diagnosis.service';
import type { LocalImage } from '../components/features/ImageUploader/ImageUploader';

interface UseDiagnosesResult {
  readonly items: readonly DiagnosisSummary[];
  readonly isLoading: boolean;
  readonly error: ApiErrorBody | null;
  refresh(): Promise<void>;
  /**
   * Returns the full result, not just the diagnosis: the caller needs the error *code* to react
   * to it (a spent allowance opens the paywall, a failure shows a message). Reading `error` from
   * this hook straight after awaiting would still hold the previous render's value.
   */
  submit(
    input: CreateDiagnosisInput,
    images: readonly LocalImage[]
  ): Promise<ServiceResult<Diagnosis>>;
}

export function useDiagnoses(): UseDiagnosesResult {
  const [items, setItems] = useState<readonly DiagnosisSummary[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<ApiErrorBody | null>(null);

  const refresh = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError(null);
    const result = await diagnosisService.list();
    setIsLoading(false);
    if (!result.success) {
      setError(result.error);
      return;
    }
    setItems(result.data);
  }, []);

  const submit = useCallback(
    async (
      input: CreateDiagnosisInput,
      images: readonly LocalImage[]
    ): Promise<ServiceResult<Diagnosis>> => {
      setIsLoading(true);
      setError(null);
      const result = await diagnosisService.create(input, images);
      setIsLoading(false);
      if (result.error) setError(result.error);
      return result;
    },
    []
  );

  return { items, isLoading, error, refresh, submit };
}
