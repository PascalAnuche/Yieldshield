/**
 * Frontend diagnosis service. Submits multipart diagnoses and reads history. Transforms only —
 * tier limits and AI orchestration are server-side.
 */

import { Platform } from 'react-native';

import type { ApiPaginatedResponse, ServiceResult } from '@shared/types/api.types';
import type { Diagnosis, DiagnosisSummary } from '@shared/types/diagnosis.types';
import type {
  CreateDiagnosisInput,
  DiagnosisOutcomeInput,
  ListDiagnosesInput,
} from '@shared/validation/diagnosis.validation';

import { request } from './apiClient';
import type { LocalImage } from '../components/features/ImageUploader/ImageUploader';

async function buildForm(input: CreateDiagnosisInput, images: readonly LocalImage[]): Promise<FormData> {
  const form = new FormData();
  form.append('category', input.category);
  if (input.species_or_variety) form.append('species_or_variety', input.species_or_variety);
  if (input.age) form.append('age', input.age);
  if (input.symptoms_text) form.append('symptoms_text', input.symptoms_text);
  if (input.location) form.append('location', input.location);

  for (const [index, image] of images.entries()) {
    if (Platform.OS === 'web') {
      // Browsers need a real Blob; the camera/picker uri is a blob:/data: URL we can fetch.
      // RN's FormData typing lacks the browser's 3-arg append, hence the cast.
      const blob = await (await fetch(image.uri)).blob();
      (form.append as (name: string, value: Blob, fileName?: string) => void)(
        'images',
        blob,
        `image_${index}.jpg`
      );
    } else {
      // React Native's FormData accepts a { uri, name, type } file descriptor.
      const file = { uri: image.uri, name: `image_${index}.jpg`, type: 'image/jpeg' };
      form.append('images', file as unknown as Blob);
    }
  }

  return form;
}

export const diagnosisService = {
  async create(input: CreateDiagnosisInput, images: readonly LocalImage[]): Promise<ServiceResult<Diagnosis>> {
    return request('/diagnoses', { method: 'POST', form: await buildForm(input, images) });
  },

  async list(filters: Partial<ListDiagnosesInput> = {}): Promise<ApiPaginatedResponse<DiagnosisSummary>> {
    const result = await request<DiagnosisSummary[]>('/diagnoses', { query: filters });
    if (result.error) return { success: false, error: result.error };
    return { success: true, data: result.data, meta: { page: 1, per_page: 20, total: result.data.length, total_pages: 1 } };
  },

  async getById(id: string): Promise<ServiceResult<Diagnosis>> {
    return request(`/diagnoses/${id}`);
  },

  /** Record the treatment outcome and/or an outcome note on a diagnosis. */
  async addOutcome(id: string, input: DiagnosisOutcomeInput): Promise<ServiceResult<Diagnosis>> {
    return request(`/diagnoses/${id}/outcome`, { method: 'PATCH', body: input });
  },
};
