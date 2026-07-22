/**
 * Shared API envelope types — every API response uses this shape (API.md,
 * .agent/skills/api-route-scaffolder/SKILL.md). Imported by both client services and the server.
 */

import type { ApiErrorCode } from '../constants/ERROR_CODES';

export interface PaginationMeta {
  readonly page: number;
  readonly per_page: number;
  readonly total: number;
  readonly total_pages: number;
}

export interface ApiSuccess<T> {
  readonly success: true;
  readonly data: T;
}

export interface ApiPaginatedSuccess<T> {
  readonly success: true;
  readonly data: readonly T[];
  readonly meta: PaginationMeta;
}

export interface ApiErrorBody {
  readonly code: ApiErrorCode;
  /** Human-readable, user-safe message — never a stack trace or internal detail. */
  readonly message: string;
  /** Optional per-field messages, present only on validation errors. */
  readonly fields?: Readonly<Record<string, string>>;
}

export interface ApiError {
  readonly success: false;
  readonly error: ApiErrorBody;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;
export type ApiPaginatedResponse<T> = ApiPaginatedSuccess<T> | ApiError;

/** Typed result returned by client services (.agent/rules/architecture.md error handling). */
export type ServiceResult<T> = { readonly data: T; readonly error: null } | { readonly data: null; readonly error: ApiErrorBody };
