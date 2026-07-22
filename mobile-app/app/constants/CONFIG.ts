/**
 * App-wide configuration. Values are environment-injected at build time; no secrets live in the
 * client (.agent/rules/security.md). The AI service key and payment keys are never present here.
 */
import Constants from 'expo-constants';

/** In development, the dev machine's address is whatever host Metro is serving from
 *  (Constants.expoConfig.hostUri, e.g. "192.168.1.5:8081") — the API lives on the same machine
 *  on port 3000. This works on physical devices with no .env needed and survives IP changes. */
function resolveApiBaseUrl(): string {
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL;
  const metroHost = Constants.expoConfig?.hostUri?.split(':')[0];
  if (metroHost) return `http://${metroHost}:3000/api/v1`;
  return 'http://localhost:3000/api/v1';
}

export const CONFIG = {
  /** Backend base URL. EXPO_PUBLIC_API_URL overrides; otherwise derived from the Metro host. */
  apiBaseUrl: resolveApiBaseUrl(),
  /**
   * Preview mode — when true the API client returns local sample data instead of calling the
   * backend, so the app is tappable in Expo Go / web with no server running. Set to false to talk
   * to a real API. PREVIEW ONLY — not for production.
   */
  useMock: true,
  /** Free-tier guest diagnosis allowance before account creation is required (API.md). */
  guestDiagnosisLimit: 3,
  /** Show a skeleton loader only when content takes longer than this (component-rules.md). */
  skeletonDelayMs: 300,
} as const;
