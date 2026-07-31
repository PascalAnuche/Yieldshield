/**
 * Database row types and table name constants. Models define schema-shaped data types only — no
 * business logic, no HTTP (.agent/rules/architecture.md). Row types use snake_case to match the
 * columns created by the migrations.
 */

import type {
  AccessTier,
  AccuracyRating,
  DiagnosisCategory,
  DiagnosisStatus,
  ImageUploadStatus,
  Language,
  NotificationType,
  ReminderKind,
  ReminderRepeat,
  TreatmentOutcome,
  UserRole,
} from '@shared/constants/ENUMS';
import type { AiResult, Recommendation } from '@shared/types/diagnosis.types';

export const TABLES = {
  USERS: 'users',
  DIAGNOSES: 'diagnoses',
  IMAGES: 'images',
  NOTIFICATIONS: 'notifications',
  NOTIFICATION_PREFERENCES: 'notification_preferences',
  FEEDBACK: 'feedback',
  OTP_CODES: 'otp_codes',
  SESSIONS: 'sessions',
  SUBSCRIPTIONS: 'subscriptions',
  PAYMENT_EVENTS: 'payment_events',
  CHAT_MESSAGES: 'chat_messages',
  REMINDERS: 'reminders',
} as const;

export interface ChatMessageRow {
  id: string;
  user_id: string;
  diagnosis_id: string | null;
  role: 'user' | 'assistant';
  message: string;
  created_at: string;
}

export interface UserRow {
  id: string;
  name: string;
  phone_or_email: string | null;
  role: UserRole;
  location: string | null;
  language: Language;
  farm_types: DiagnosisCategory[];
  tier: AccessTier;
  is_guest: boolean;
  /** bcrypt hash — set only for email/password accounts. */
  password_hash: string | null;
  /** Optional contact number collected at sign-up. */
  phone: string | null;
  /** Social sign-in linkage ('google' | 'apple'); null for email accounts. */
  auth_provider: string | null;
  provider_subject: string | null;
  created_at: string;
  updated_at: string;
}

export interface DiagnosisRow {
  id: string;
  user_id: string;
  category: DiagnosisCategory;
  species_or_variety: string | null;
  age: string | null;
  symptoms_text: string | null;
  location: string | null;
  ai_result: AiResult | null;
  confidence_score: number | null;
  recommendations: Recommendation[];
  outcome_note: string | null;
  treatment_outcome: TreatmentOutcome | null;
  status: DiagnosisStatus;
  created_at: string;
  updated_at: string;
}

export interface ImageRow {
  id: string;
  diagnosis_id: string;
  file_url: string;
  file_format: string;
  quality_score: number | null;
  upload_status: ImageUploadStatus;
  uploaded_at: string;
}

export interface NotificationRow {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string | null;
  message: string;
  body: string | null;
  is_read: boolean;
  reminder_id: string | null;
  diagnosis_id: string | null;
  created_at: string;
}

export interface ReminderRow {
  id: string;
  user_id: string;
  title: string;
  subject: string | null;
  notes: string | null;
  kind: ReminderKind;
  repeat: ReminderRepeat;
  due_at: string;
  last_fired_at: string | null;
  is_active: boolean;
  diagnosis_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface NotificationPreferencesRow {
  id: string;
  user_id: string;
  outbreak_alert: boolean;
  vaccination_reminder: boolean;
  treatment_followup: boolean;
  re_diagnosis: boolean;
  seasonal: boolean;
  system: boolean;
  updated_at: string;
}

export interface FeedbackRow {
  id: string;
  diagnosis_id: string;
  user_id: string | null;
  accuracy_rating: AccuracyRating;
  treatment_outcome: TreatmentOutcome | null;
  submitted_at: string;
}

export interface OtpCodeRow {
  id: string;
  phone_or_email: string;
  code_hash: string;
  attempts: number;
  consumed: boolean;
  expires_at: string;
  created_at: string;
}

export interface SessionRow {
  id: string;
  user_id: string;
  refresh_token_hash: string;
  revoked: boolean;
  expires_at: string;
  created_at: string;
  rotated_at: string | null;
}

export interface SubscriptionRow {
  id: string;
  user_id: string;
  plan: string | null;
  processor: string | null;
  processor_reference: string | null;
  status: string;
  cancel_at_period_end: boolean;
  current_period_end: string | null;
  created_at: string;
  updated_at: string;
}

export interface PaymentEventRow {
  id: string;
  processor: string;
  processor_event_id: string | null;
  processor_reference: string | null;
  event_type: string;
  user_id: string | null;
  amount: number | null;
  currency: string | null;
  plan: string | null;
  status: string;
  created_at: string;
}
