/**
 * Image upload constraints — enforced on the server as a security boundary
 * (.agent/rules/security.md) and surfaced on the client for UX only.
 */

export const MAX_IMAGE_SIZE_MB = 10;
export const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;

export const MIN_IMAGES_PER_DIAGNOSIS = 1;
export const MAX_IMAGES_PER_DIAGNOSIS = 5;

/** Accepted MIME types — validated by header signature, not extension alone. */
export const ACCEPTED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

/** Accepted extensions, shown to the user when validation fails. */
export const ACCEPTED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'] as const;

export type AcceptedImageMimeType = (typeof ACCEPTED_IMAGE_MIME_TYPES)[number];
