/**
 * Validation middleware. Every route that accepts a body, query, or params validates against a
 * Zod schema before the handler runs (.agent/rules/security.md, architecture.md). Validation
 * happens server-side as a security boundary; unknown fields are rejected by the schema.
 */

import { ZodError, type ZodTypeAny } from 'zod';

import { AppError } from '../utils/AppError';

import type { NextFunction, Request, Response } from 'express';

type ValidationTarget = 'body' | 'query' | 'params';

function toFieldErrors(error: ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.') || '_';
    if (!fields[key]) fields[key] = issue.message;
  }
  return fields;
}

export function validate(schema: ZodTypeAny, target: ValidationTarget = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[target]);
    if (!result.success) {
      next(AppError.validation('Please check the highlighted fields.', toFieldErrors(result.error)));
      return;
    }
    // Replace with the parsed (and coerced/defaulted) value.
    req[target] = result.data;
    next();
  };
}
