/**
 * API client. The only place the app talks HTTP — components and hooks never call fetch directly
 * (.agent/rules/architecture.md). Returns a typed ServiceResult; UI receives typed error bodies,
 * never raw errors.
 */

import { ApiErrorCode } from '@shared/constants/ERROR_CODES';
import type { ApiErrorBody, ServiceResult } from '@shared/types/api.types';

import { CONFIG } from '../constants/CONFIG';
import { GENERIC_ERROR_MESSAGE } from '../constants/MESSAGES';
import { mockRequest } from './mock/mockApi';
import { getAccessToken } from './secureStorage';

interface RequestOptions {
  readonly method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  readonly body?: unknown;
  readonly query?: Readonly<Record<string, string | number | boolean | undefined>>;
  readonly auth?: boolean;
  /** Multipart form data for image uploads; takes precedence over `body`. */
  readonly form?: FormData;
}

function buildUrl(path: string, query?: RequestOptions['query']): string {
  const url = new URL(`${CONFIG.apiBaseUrl}${path}`);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined) url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

const networkError: ApiErrorBody = {
  code: ApiErrorCode.INTERNAL_ERROR,
  message: GENERIC_ERROR_MESSAGE,
};

/** Domains that talk to the real backend while the rest of the app is still on mock preview data.
 *  Auth is integrated first; widen this as each domain's backend lands. */
const INTEGRATED_PREFIXES = [
  '/auth',
  '/diagnoses',
  '/users',
  '/payments',
  '/notifications',
  '/reminders',
];

const isIntegrated = (path: string): boolean =>
  INTEGRATED_PREFIXES.some((prefix) => path.startsWith(prefix));

// The cloud backend (free tier) sleeps when idle; the first request wakes it and can take up to a
// minute. Give each attempt a generous timeout and retry once so a cold start never surfaces as an
// error to the user.
const REQUEST_TIMEOUT_MS = 45_000;
const MAX_ATTEMPTS = 2;

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/** fetch with an AbortController timeout so a hung connection rejects instead of waiting forever. */
async function fetchWithTimeout(url: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<ServiceResult<T>> {
  const { method = 'GET', body, query, auth = true, form } = options;

  if (CONFIG.useMock && !isIntegrated(path)) return mockRequest<T>(path, method, body);

  const headers: Record<string, string> = {};
  if (auth) {
    const token = await getAccessToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  if (!form && body !== undefined) headers['Content-Type'] = 'application/json';

  const url = buildUrl(path, query);
  const init: RequestInit = {
    method,
    headers,
    body: form ?? (body !== undefined ? JSON.stringify(body) : undefined),
  };

  // Retry only transient transport failures (timeout / network drop / cold start). A real HTTP
  // response — even an error status — is returned as-is; those are not retried.
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    try {
      const response = await fetchWithTimeout(url, init);

      if (response.status === 204) return { data: null as T, error: null };

      const json = (await response.json()) as { success: boolean; data?: T; error?: ApiErrorBody };

      if (!response.ok || !json.success) {
        return { data: null, error: json.error ?? networkError };
      }
      return { data: json.data as T, error: null };
    } catch {
      // Transport failure — wake-up delays and blips are worth one more try before giving up.
      if (attempt < MAX_ATTEMPTS) {
        await sleep(1_000);
        continue;
      }
      return { data: null, error: networkError };
    }
  }

  return { data: null, error: networkError };
}
