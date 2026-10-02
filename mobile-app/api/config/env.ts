/**
 * Environment configuration — validated once at startup. The process must not boot with missing
 * or malformed required config (.agent/rules/architecture.md). Secrets are read here and injected;
 * business logic never reads `process.env` directly (.agent/rules/security.md).
 */

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { z } from 'zod';

/** Minimal .env loader (development convenience — no dependency). Never overrides real env vars. */
function loadDotEnv(): void {
  const envPath = join(process.cwd(), '.env');
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
    if (!match || line.trimStart().startsWith('#')) continue;
    const [, key, value] = match;
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'staging', 'production']).default('development'),

  /** Injected by cloud hosts (Render/Railway); takes precedence over API_PORT when present. */
  PORT: z.coerce.number().int().positive().optional(),
  API_PORT: z.coerce.number().int().positive().default(3000),
  API_BASE_URL: z.string().url(),
  CORS_ALLOWED_ORIGINS: z
    .string()
    .min(1)
    .transform((value) => value.split(',').map((origin) => origin.trim())),

  DATABASE_URL: z.string().min(1),

  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  ADMIN_JWT_SECRET: z.string().min(32),
  ACCESS_TOKEN_TTL_SECONDS: z.coerce.number().int().positive().default(900),
  REFRESH_TOKEN_TTL_SECONDS: z.coerce.number().int().positive().default(604800),

  STORAGE_BUCKET: z.string().min(1),
  STORAGE_REGION: z.string().min(1),
  STORAGE_ACCESS_KEY: z.string().min(1),
  STORAGE_SECRET_KEY: z.string().min(1),
  SIGNED_URL_TTL_SECONDS: z.coerce.number().int().positive().max(3600).default(3600),

  /** Which AI backend serves diagnoses. `dev` uses the built-in offline analyzer. */
  AI_PROVIDER: z.enum(['dev', 'anthropic', 'openai', 'google']).default('dev'),
  /** Model id for the selected provider. Falls back to a sensible default per provider. */
  AI_MODEL: z.string().min(1).optional(),
  /**
   * Optional cheaper backend for chat. Diagnosis is where accuracy earns its cost; conversation
   * rarely needs the same tier, and chat replays history so it is a real share of the bill.
   * Both default to the diagnosis setting when unset.
   */
  AI_CHAT_PROVIDER: z.enum(['dev', 'anthropic', 'openai', 'google']).optional(),
  AI_CHAT_MODEL: z.string().min(1).optional(),
  /**
   * Backup model on the same provider, tried once when the main model stays busy after retries.
   * A different model usually sits in a different capacity pool, so it is often free when the
   * main one is overloaded. Unset means retries only.
   */
  AI_FALLBACK_MODEL: z.string().min(1).optional(),
  /** Provider keys — only the selected provider's key is required. Server-side only. */
  ANTHROPIC_API_KEY: z.string().min(1).optional(),
  OPENAI_API_KEY: z.string().min(1).optional(),
  GOOGLE_API_KEY: z.string().min(1).optional(),

  /** Legacy self-hosted AI service seam; unused once AI_PROVIDER is set. */
  AI_SERVICE_URL: z.string().url().optional(),
  AI_SERVICE_API_KEY: z.string().min(1).optional(),

  PAYSTACK_SECRET_KEY: z.string().min(1),
  PAYSTACK_WEBHOOK_SECRET: z.string().min(1),
  STRIPE_SECRET_KEY: z.string().min(1),
  STRIPE_WEBHOOK_SECRET: z.string().min(1),

  /**
   * RevenueCat — the App Store / Play Store billing rail. Optional so the API still boots before
   * the store accounts exist; the webhook fails closed while the secret is unset.
   */
  REVENUECAT_API_KEY: z.string().min(1).optional(),
  REVENUECAT_WEBHOOK_SECRET: z.string().min(1).optional(),
  /** Entitlement identifier configured in RevenueCat that maps to the premium tier. */
  REVENUECAT_ENTITLEMENT_ID: z.string().min(1).default('premium'),
});

export type AppConfig = z.infer<typeof envSchema>;

let cachedConfig: AppConfig | null = null;

/** Parse and cache config. Throws a readable error listing every missing/invalid variable. */
export function loadConfig(): AppConfig {
  if (cachedConfig) return cachedConfig;

  loadDotEnv();
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    throw new Error(`Invalid or missing environment configuration:\n${issues}`);
  }

  cachedConfig = parsed.data;
  return cachedConfig;
}

export const isProduction = (): boolean => loadConfig().NODE_ENV === 'production';
