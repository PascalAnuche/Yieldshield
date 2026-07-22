/**
 * Structured logger (pino). Logging level is configurable per environment; debug logging is off
 * in production (.agent/rules/security.md). NEVER log PII — names, phone/email, locations, image
 * content. Log IDs and event types only. Use `redact` paths as a backstop.
 */

import pino from 'pino';

import { loadConfig } from '../config/env';

const config = loadConfig();

export const logger = pino({
  level: config.NODE_ENV === 'production' ? 'info' : 'debug',
  redact: {
    paths: [
      'name',
      'phone_or_email',
      'email',
      'phone',
      'location',
      'password',
      'otp',
      'access_token',
      'refresh_token',
      'authorization',
      'req.headers.authorization',
      'card',
      'payment_method',
    ],
    censor: '[redacted]',
  },
  base: undefined,
});
