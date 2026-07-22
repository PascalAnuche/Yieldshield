/**
 * Cryptographic helpers. OTPs and refresh tokens are only ever stored hashed
 * (.agent/rules/security.md). File header signatures are checked so uploads can't masquerade as
 * images by extension/MIME alone.
 */

import crypto from 'node:crypto';

import type { AcceptedImageMimeType } from '@shared/constants/UPLOAD';

export function sha256(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

/** Cryptographically random 6-digit OTP as a string (leading zeros preserved). */
export function generateOtp(): string {
  return crypto.randomInt(0, 1_000_000).toString().padStart(6, '0');
}

/** Opaque, URL-safe random token (for refresh tokens before hashing). */
export function randomToken(bytes = 48): string {
  return crypto.randomBytes(bytes).toString('base64url');
}

/** Timing-safe string comparison. */
export function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/** HMAC-SHA512 hex digest (Paystack webhook signature scheme). */
export function hmacSha512(payload: Buffer, secret: string): string {
  return crypto.createHmac('sha512', secret).update(payload).digest('hex');
}

/** HMAC-SHA256 hex digest (Stripe webhook signature scheme). */
export function hmacSha256(payload: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(payload).digest('hex');
}

const HEADER_SIGNATURES: Readonly<Record<AcceptedImageMimeType, readonly number[][]>> = {
  'image/jpeg': [[0xff, 0xd8, 0xff]],
  'image/png': [[0x89, 0x50, 0x4e, 0x47]],
  'image/webp': [[0x52, 0x49, 0x46, 0x46]], // "RIFF" — WEBP container
};

/** Verify the file's magic bytes match the declared MIME type. */
export function verifyImageHeader(buffer: Buffer, mime: AcceptedImageMimeType): boolean {
  const candidates = HEADER_SIGNATURES[mime];
  return candidates.some((signature) =>
    signature.every((byte, index) => buffer[index] === byte)
  );
}
