/**
 * Base application error. Services throw typed AppErrors; the central error handler converts them
 * to the standard error envelope (.agent/rules/code-style.md, architecture.md). The `message`
 * must always be user-safe — never embed stack traces or internal detail.
 */

import { ApiErrorCode, ERROR_STATUS } from '@shared/constants/ERROR_CODES';

export class AppError extends Error {
  readonly code: ApiErrorCode;
  readonly statusCode: number;
  readonly fields?: Readonly<Record<string, string>>;

  constructor(code: ApiErrorCode, message: string, fields?: Record<string, string>) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.statusCode = ERROR_STATUS[code];
    this.fields = fields;
    Object.setPrototypeOf(this, AppError.prototype);
  }

  static validation(message: string, fields?: Record<string, string>): AppError {
    return new AppError(ApiErrorCode.VALIDATION_ERROR, message, fields);
  }

  static unauthenticated(message = 'Please sign in to continue.'): AppError {
    return new AppError(ApiErrorCode.UNAUTHENTICATED, message);
  }

  static unauthorized(message = 'You do not have access to this resource.'): AppError {
    return new AppError(ApiErrorCode.UNAUTHORIZED, message);
  }

  static tierRequired(message = 'This feature requires a Premium subscription.'): AppError {
    return new AppError(ApiErrorCode.TIER_REQUIRED, message);
  }

  static notFound(message = 'Not found.'): AppError {
    return new AppError(ApiErrorCode.NOT_FOUND, message);
  }

  static duplicate(message = 'This item already exists.'): AppError {
    return new AppError(ApiErrorCode.DUPLICATE, message);
  }

  static aiUnavailable(message = 'Our diagnosis service is busy. Please try again shortly.'): AppError {
    return new AppError(ApiErrorCode.AI_UNAVAILABLE, message);
  }

  static internal(message = 'Something went wrong. Please try again.'): AppError {
    return new AppError(ApiErrorCode.INTERNAL_ERROR, message);
  }
}
