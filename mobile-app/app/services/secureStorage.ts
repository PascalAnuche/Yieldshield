/**
 * Secure token storage. On device, tokens MUST live in the platform secure keychain (iOS Keychain,
 * Android Keystore) — never AsyncStorage (.agent/rules/security.md). This module is the single
 * abstraction; the keychain binding is the integration seam (TODO [YS-210]). An in-memory fallback
 * is used until the native module is wired so the app remains testable.
 */

export interface SecureStore {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

const memory = new Map<string, string>();

// TODO [YS-210]: replace with react-native-keychain-backed implementation.
const inMemoryStore: SecureStore = {
  async getItem(key) {
    return memory.get(key) ?? null;
  },
  async setItem(key, value) {
    memory.set(key, value);
  },
  async removeItem(key) {
    memory.delete(key);
  },
};

export const secureStore: SecureStore = inMemoryStore;

export const TOKEN_KEYS = {
  ACCESS: 'yieldshield.access_token',
  REFRESH: 'yieldshield.refresh_token',
} as const;

export async function getAccessToken(): Promise<string | null> {
  return secureStore.getItem(TOKEN_KEYS.ACCESS);
}

export async function setTokens(accessToken: string, refreshToken: string): Promise<void> {
  await secureStore.setItem(TOKEN_KEYS.ACCESS, accessToken);
  await secureStore.setItem(TOKEN_KEYS.REFRESH, refreshToken);
}

export async function clearTokens(): Promise<void> {
  await secureStore.removeItem(TOKEN_KEYS.ACCESS);
  await secureStore.removeItem(TOKEN_KEYS.REFRESH);
}
