/**
 * App-wide configuration. No secrets live in the client (.agent/rules/security.md) — the AI
 * service key and payment keys are never present here.
 */

/**
 * Backend base URL. The app talks to the always-on cloud backend (Render + Supabase) so sign-in
 * works on any device and network with no local server. This is a plain constant — not read from
 * EXPO_PUBLIC_* env — so it takes effect on a normal in-app reload, without a Metro restart or
 * cache clear (env values are frozen into the bundle at Metro start and are easy to get stale).
 *
 * For local backend work, temporarily point this at your machine, e.g.
 *   'http://192.168.1.5:3000/api/v1'  (your PC's LAN IP; run `npm run dev:stack`).
 */
const CLOUD_API_URL = 'https://yieldshield-api.onrender.com/api/v1';

export const CONFIG = {
  /** Backend base URL — the live cloud API. */
  apiBaseUrl: CLOUD_API_URL,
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
