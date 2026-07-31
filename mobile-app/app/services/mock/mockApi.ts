/**
 * Preview-only mock backend. When CONFIG.useMock is true, the API client routes here instead of
 * making real HTTP calls, so the app is fully tappable in Expo Go / web without running the
 * backend. This is NOT part of the production app — it exists purely for local preview.
 */

import {
  AccessTier,
  DiagnosisCategory,
  DiagnosisStatus,
  Language,
  NotificationType,
  RecommendationType,
  UserRole,
} from '@shared/constants/ENUMS';
import { ApiErrorCode } from '@shared/constants/ERROR_CODES';
import type { ServiceResult } from '@shared/types/api.types';
import type { Diagnosis, DiagnosisSummary } from '@shared/types/diagnosis.types';
import type { Notification } from '@shared/types/notification.types';
import type { AuthUser } from '@shared/types/user.types';

const mockUser: AuthUser = {
  id: 'mock-user',
  name: 'Demo Farmer',
  role: UserRole.FARMER,
  tier: AccessTier.FREE,
  language: Language.EN,
};

const sampleDiagnosis: Diagnosis = {
  id: 'mock-diagnosis-1',
  user_id: 'mock-user',
  category: DiagnosisCategory.CROP,
  species_or_variety: 'Maize',
  age: null,
  symptoms_text: 'Long grey-green lesions on the leaves.',
  location: 'Kano State',
  confidence_score: 0.87,
  ai_result: {
    top_diagnosis: {
      name: 'Northern Corn Leaf Blight',
      local_name: 'Isan Oka Blight',
      confidence_score: 0.87,
      confidence_label: 'High Confidence',
      description:
        'A fungal disease caused by Exserohilum turcicum that affects maize leaves, forming long grey-green lesions.',
    },
    alternatives: [
      { name: 'Gray Leaf Spot', confidence_score: 0.09 },
      { name: 'Common Rust', confidence_score: 0.04 },
    ],
  },
  recommendations: [
    { type: RecommendationType.TREATMENT, step: 1, description: 'Remove and destroy affected leaves immediately.' },
    { type: RecommendationType.TREATMENT, step: 2, description: 'Apply a locally available fungicide such as mancozeb at the recommended rate.' },
    { type: RecommendationType.PREVENTION, step: 1, description: 'Plant resistant maize varieties next season.' },
    { type: RecommendationType.PREVENTION, step: 2, description: 'Rotate crops and avoid overhead irrigation late in the day.' },
  ],
  outcome_note: null,
  treatment_outcome: null,
  status: DiagnosisStatus.COMPLETE,
  images: [],
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

const sampleSummary: DiagnosisSummary = {
  id: sampleDiagnosis.id,
  category: DiagnosisCategory.CROP,
  species_or_variety: 'Maize',
  top_diagnosis: 'Northern Corn Leaf Blight',
  confidence_score: 0.87,
  status: DiagnosisStatus.COMPLETE,
  thumbnail: null,
  created_at: sampleDiagnosis.created_at,
};

const hoursAgo = (hours: number): string => new Date(Date.now() - hours * 3_600_000).toISOString();

/** Preview data only — `body` is what the detail screen shows when one is opened. */
const sampleNotifications: readonly Notification[] = [
  {
    id: 'mock-notif-1',
    type: NotificationType.OUTBREAK_ALERT,
    title: 'Fall armyworm nearby',
    message: 'Fall armyworm reported near Kaduna. Check your maize this week.',
    body:
      'Extension officers have confirmed fall armyworm in several farms around Kaduna. Inspect the ' +
      'whorls of young maize for ragged holes and moist sawdust-like frass. Treat early — larvae are ' +
      'far easier to control before they burrow deep into the whorl.',
    is_read: false,
    reminder_id: null,
    diagnosis_id: null,
    created_at: hoursAgo(1),
  },
  {
    id: 'mock-notif-2',
    type: NotificationType.VACCINATION_REMINDER,
    title: 'PPR vaccine due',
    message: 'Your goats are due for the PPR vaccine.',
    body: 'Peste des petits ruminants spreads quickly in a mixed herd. Ask your vet about vaccinating the whole flock together.',
    is_read: false,
    reminder_id: null,
    diagnosis_id: null,
    created_at: hoursAgo(6),
  },
  {
    id: 'mock-notif-3',
    type: NotificationType.TREATMENT_FOLLOWUP,
    title: 'How is the treatment going?',
    message: 'How is the maize treatment going? Log the outcome.',
    body: 'Recording whether a treatment worked helps the assistant give better advice next time.',
    is_read: true,
    reminder_id: null,
    diagnosis_id: null,
    created_at: hoursAgo(48),
  },
  {
    id: 'mock-notif-4',
    type: NotificationType.SEASONAL,
    title: 'Rainy season is coming',
    message: 'Rainy season starts soon — prepare drainage for your beds.',
    body: 'Standing water invites root rot and fungal disease. Clear channels between beds before the first heavy rains.',
    is_read: true,
    reminder_id: null,
    diagnosis_id: null,
    created_at: hoursAgo(72),
  },
];

const ok = <T>(data: T): ServiceResult<T> => ({ data, error: null });
const delay = (ms = 350): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Social providers this mock session has already "created an account" for. The first sign-in per
 * provider returns is_new_user: true (a real backend would persist this); later sign-ins are
 * returning users and skip profile setup.
 */
const seenSocialProviders = new Set<string>();

/** Emails registered via the sign-up form this session. Sign-in only succeeds for these — an
 *  account is required before reaching the homepage, so unknown credentials are rejected. */
const registeredEmails = new Map<string, string>(); // email -> display name

const session = { access_token: 'mock', refresh_token: 'mock', expires_in: 900, user: mockUser };

const fail = (code: ApiErrorCode, message: string): ServiceResult<never> => ({
  data: null,
  error: { code, message },
});

/** Route a mock request by method + path. Returns sample data for the endpoints the UI uses. */
export async function mockRequest<T>(path: string, method: string, body?: unknown): Promise<ServiceResult<T>> {
  await delay();

  if (path === '/auth/social') {
    const provider = (body as { provider?: string } | undefined)?.provider ?? 'social';
    const isNewUser = !seenSocialProviders.has(provider);
    seenSocialProviders.add(provider);
    return ok({ ...session, is_new_user: isNewUser }) as ServiceResult<T>;
  }
  if (path === '/auth/email/register') {
    const input = body as { name?: string; email?: string } | undefined;
    const registeredEmail = input?.email ?? 'demo@yieldshield.app';
    const displayName = input?.name ?? mockUser.name;
    registeredEmails.set(registeredEmail, displayName);
    return ok({ ...session, user: { ...mockUser, name: displayName }, is_new_user: true }) as ServiceResult<T>;
  }
  if (path === '/auth/email/login') {
    const input = body as { email?: string } | undefined;
    const loginEmail = input?.email ?? '';
    if (!registeredEmails.has(loginEmail)) {
      return fail(ApiErrorCode.UNAUTHENTICATED, 'No account found for this email.') as ServiceResult<T>;
    }
    return ok({
      ...session,
      user: { ...mockUser, name: registeredEmails.get(loginEmail) ?? mockUser.name },
      is_new_user: false,
    }) as ServiceResult<T>;
  }
  if (path === '/auth/guest' || path === '/auth/otp/verify') {
    return ok({ ...session, is_new_user: false }) as ServiceResult<T>;
  }
  if (path === '/auth/password/reset') {
    return ok({ message: 'Reset link sent.' }) as ServiceResult<T>;
  }
  if (path === '/auth/otp/request') {
    return ok({ message: 'OTP sent.', expires_in: 300 }) as ServiceResult<T>;
  }
  if (path === '/diagnoses' && method === 'POST') {
    return ok(sampleDiagnosis) as ServiceResult<T>;
  }
  if (path === '/diagnoses' && method === 'GET') {
    return ok([sampleSummary]) as ServiceResult<T>;
  }
  if (path.startsWith('/diagnoses/')) {
    return ok(sampleDiagnosis) as ServiceResult<T>;
  }
  if (path === '/chat/message') {
    return ok({
      message_id: `mock-${Date.now()}`,
      response:
        'For Northern Corn Leaf Blight, remove affected leaves and apply mancozeb. Plant resistant varieties next season to prevent recurrence.',
      sources_consulted: ['diagnosis_context', 'general_knowledge'],
      follow_up_suggestions: ['What fungicide is available locally?', 'How do I spot it early?'],
    }) as ServiceResult<T>;
  }
  if (path === '/notifications') {
    return ok(sampleNotifications) as ServiceResult<T>;
  }

  return ok(null as T);
}
