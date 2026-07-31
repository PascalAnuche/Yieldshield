/**
 * Canonical enumerations for YieldShield.
 *
 * Values match the database schema (.agent/skills/data-migration-runner/SKILL.md) and the API
 * contract (API.md) exactly. These are the single source of truth — never use loose string
 * literals for categories, roles, statuses, or tiers anywhere in the codebase
 * (see .agent/rules/code-style.md).
 */

export enum DiagnosisCategory {
  CROP = 'crop',
  LIVESTOCK = 'livestock',
  FISH = 'fish',
  PET = 'pet',
  PLANT = 'plant',
}

export enum UserRole {
  FARMER = 'farmer',
  ANIMAL_REARER = 'animal_rearer',
  VET = 'vet',
  PLANT_OWNER = 'plant_owner',
  PET_OWNER = 'pet_owner',
  FISH_FARMER = 'fish_farmer',
}

export enum DiagnosisStatus {
  PENDING = 'pending',
  COMPLETE = 'complete',
  FAILED = 'failed',
  REFERRED = 'referred',
}

export enum AccessTier {
  FREE = 'free',
  PREMIUM = 'premium',
  INSTITUTIONAL = 'institutional',
}

export enum Language {
  EN = 'en',
  HA = 'ha',
  YO = 'yo',
  IG = 'ig',
}

export enum ImageUploadStatus {
  UPLOADED = 'uploaded',
  QUEUED = 'queued',
  FAILED = 'failed',
}

/** What a reminder is for. Drives its icon and default copy. */
export enum ReminderKind {
  MEDICATION = 'medication',
  VACCINATION = 'vaccination',
  FEEDING = 'feeding',
  WATERING = 'watering',
  TREATMENT = 'treatment',
  CHECKUP = 'checkup',
}

/** How often a reminder comes back round. `ONCE` fires a single time, then deactivates. */
export enum ReminderRepeat {
  ONCE = 'once',
  DAILY = 'daily',
  WEEKLY = 'weekly',
  FORTNIGHTLY = 'fortnightly',
  MONTHLY = 'monthly',
}

export enum NotificationType {
  OUTBREAK_ALERT = 'outbreak_alert',
  VACCINATION_REMINDER = 'vaccination_reminder',
  TREATMENT_FOLLOWUP = 'treatment_followup',
  RE_DIAGNOSIS = 're_diagnosis',
  SEASONAL = 'seasonal',
  SYSTEM = 'system',
}

export enum AccuracyRating {
  CORRECT = 'correct',
  INCORRECT = 'incorrect',
  UNSURE = 'unsure',
}

export enum TreatmentOutcome {
  WORKED = 'worked',
  DID_NOT_WORK = 'did_not_work',
  IN_PROGRESS = 'in_progress',
}

export enum RecommendationType {
  TREATMENT = 'treatment',
  PREVENTION = 'prevention',
}
