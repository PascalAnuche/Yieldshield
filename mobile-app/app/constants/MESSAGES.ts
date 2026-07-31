/**
 * User-facing message catalogue. UI never renders a raw error — every error code maps to a plain,
 * one-or-two-sentence message that says what went wrong and what to do next
 * (.agent/rules/architecture.md, accessibility.md). These are English defaults; i18n overrides
 * them per locale (see utils/i18n).
 */

import { ApiErrorCode } from '@shared/constants/ERROR_CODES';

export const ERROR_MESSAGES: Readonly<Record<ApiErrorCode, string>> = {
  [ApiErrorCode.VALIDATION_ERROR]: 'Please check the highlighted fields and try again.',
  [ApiErrorCode.INVALID_FILE_FORMAT]: 'That file type is not supported. Please use a JPG, PNG, or WEBP image.',
  [ApiErrorCode.FILE_TOO_LARGE]: 'That image is too large. Please choose one under 10MB.',
  [ApiErrorCode.IMAGE_QUALITY_LOW]: 'This photo is too blurry or dark to read. Move closer, hold steady, and retake.',
  [ApiErrorCode.UNAUTHENTICATED]: 'Please sign in to continue.',
  [ApiErrorCode.UNAUTHORIZED]: 'You do not have access to this.',
  [ApiErrorCode.TIER_REQUIRED]: 'This feature is part of Premium. Upgrade to unlock it.',
  [ApiErrorCode.NOT_FOUND]: 'We could not find what you were looking for.',
  [ApiErrorCode.DUPLICATE]: 'You have already added this image. Keep it or replace it.',
  [ApiErrorCode.DIAGNOSIS_LIMIT_REACHED]: 'You have used your diagnoses for this month. Upgrade for more.',
  [ApiErrorCode.CHAT_LIMIT_REACHED]: 'You have used your questions for this month. Upgrade to keep asking.',
  [ApiErrorCode.RATE_LIMITED]: 'You are going a bit fast. Please wait a moment and try again.',
  [ApiErrorCode.AI_UNAVAILABLE]: 'Our diagnosis service is busy right now. Please try again shortly.',
  [ApiErrorCode.INTERNAL_ERROR]: 'Something went wrong. Please try again.',
};

export const GENERIC_OFFLINE_MESSAGE =
  'You are offline. Your work is saved and will sync when you reconnect.';

export const GENERIC_ERROR_MESSAGE = 'Something went wrong. Please try again.';
