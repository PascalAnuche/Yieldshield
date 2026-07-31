/**
 * Machine-readable API error codes and their HTTP status — mirrors the contract in API.md and
 * .agent/skills/api-route-scaffolder/SKILL.md. The client maps each code to a user-safe,
 * localised message; raw error details are never exposed to the client (.agent/rules/security.md).
 */

export enum ApiErrorCode {
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  INVALID_FILE_FORMAT = 'INVALID_FILE_FORMAT',
  FILE_TOO_LARGE = 'FILE_TOO_LARGE',
  IMAGE_QUALITY_LOW = 'IMAGE_QUALITY_LOW',
  UNAUTHENTICATED = 'UNAUTHENTICATED',
  UNAUTHORIZED = 'UNAUTHORIZED',
  TIER_REQUIRED = 'TIER_REQUIRED',
  NOT_FOUND = 'NOT_FOUND',
  DUPLICATE = 'DUPLICATE',
  DIAGNOSIS_LIMIT_REACHED = 'DIAGNOSIS_LIMIT_REACHED',
  CHAT_LIMIT_REACHED = 'CHAT_LIMIT_REACHED',
  RATE_LIMITED = 'RATE_LIMITED',
  AI_UNAVAILABLE = 'AI_UNAVAILABLE',
  INTERNAL_ERROR = 'INTERNAL_ERROR',
}

export const ERROR_STATUS: Readonly<Record<ApiErrorCode, number>> = {
  [ApiErrorCode.VALIDATION_ERROR]: 400,
  [ApiErrorCode.INVALID_FILE_FORMAT]: 400,
  [ApiErrorCode.FILE_TOO_LARGE]: 400,
  [ApiErrorCode.IMAGE_QUALITY_LOW]: 400,
  [ApiErrorCode.UNAUTHENTICATED]: 401,
  [ApiErrorCode.UNAUTHORIZED]: 403,
  [ApiErrorCode.TIER_REQUIRED]: 403,
  [ApiErrorCode.NOT_FOUND]: 404,
  [ApiErrorCode.DUPLICATE]: 409,
  [ApiErrorCode.DIAGNOSIS_LIMIT_REACHED]: 429,
  [ApiErrorCode.CHAT_LIMIT_REACHED]: 429,
  [ApiErrorCode.RATE_LIMITED]: 429,
  [ApiErrorCode.AI_UNAVAILABLE]: 503,
  [ApiErrorCode.INTERNAL_ERROR]: 500,
};
