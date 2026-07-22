/**
 * Object storage provider. Uploaded files are renamed to a generated UUID and only ever exposed
 * through signed, time-limited URLs (max 1 hour) — never a public URL (.agent/rules/security.md).
 *
 * Drivers:
 *  - `local` (STORAGE_REGION=local, development): files live under `<api>/.storage/` and are
 *    served by GET /api/v1/files/<key> after signature verification — no cloud account needed.
 *  - cloud (any other region): the network PUT to the bucket is the single integration seam
 *    (TODO [YS-110]); URL signing and key generation are implemented here so the contract holds.
 */

import crypto from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';

import { loadConfig } from '../../config/env';

const EXTENSION_BY_MIME: Readonly<Record<string, string>> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const isLocalDriver = (): boolean => loadConfig().STORAGE_REGION === 'local';

const localRoot = (): string => resolve(process.cwd(), '.storage');

function sign(key: string, expires: number): string {
  const config = loadConfig();
  return crypto
    .createHmac('sha256', config.STORAGE_SECRET_KEY)
    .update(`${key}:${expires}`)
    .digest('hex');
}

/** Store an image buffer and return its opaque storage key. */
export async function uploadImage(buffer: Buffer, mime: string): Promise<string> {
  const config = loadConfig();
  const ext = EXTENSION_BY_MIME[mime] ?? 'bin';
  const key = `diagnoses/${crypto.randomUUID()}.${ext}`;

  if (isLocalDriver()) {
    const filePath = join(localRoot(), key);
    mkdirSync(dirname(filePath), { recursive: true });
    writeFileSync(filePath, buffer);
    return key;
  }

  // TODO [YS-110]: PUT `buffer` to `config.STORAGE_BUCKET`/`key` via the storage SDK.
  void config;
  return key;
}

/** Build a signed, time-limited URL for a stored key. TTL is capped at 1 hour by config. */
export function getSignedUrl(key: string): string {
  const config = loadConfig();
  const expires = Math.floor(Date.now() / 1000) + config.SIGNED_URL_TTL_SECONDS;
  const signature = sign(key, expires);

  if (isLocalDriver()) {
    // Served by our own files route; API_BASE_URL must be LAN-reachable for physical devices.
    return `${config.API_BASE_URL}/files/${key}?expires=${expires}&signature=${signature}`;
  }

  const base = `https://${config.STORAGE_BUCKET}.${config.STORAGE_REGION}.storage`;
  return `${base}/${key}?expires=${expires}&signature=${signature}`;
}

/** True when a key's signature is valid and unexpired (files route, local driver only). */
export function verifySignedKey(key: string, expires: number, signature: string): boolean {
  if (!Number.isFinite(expires) || expires < Math.floor(Date.now() / 1000)) return false;
  const expected = Buffer.from(sign(key, expires));
  const given = Buffer.from(signature);
  return expected.length === given.length && crypto.timingSafeEqual(expected, given);
}

/** Absolute local path for a stored key, or null if outside the storage root (traversal guard). */
export function localFilePath(key: string): string | null {
  if (!isLocalDriver()) return null;
  const root = localRoot();
  const filePath = resolve(root, key);
  return filePath.startsWith(root + sep) ? filePath : null;
}
