/**
 * Signed-file delivery for the local storage driver (development). The signature IS the
 * authorisation: URLs are time-limited HMACs minted by the storage provider, so no session auth
 * is required — exactly like a cloud bucket's signed URL. Production uses real object storage
 * and never hits this route.
 */

import { existsSync } from 'node:fs';

import { Router } from 'express';

import { localFilePath, verifySignedKey } from '../../services/providers/storage.provider';

const router = Router();

/** Keys are provider-generated (`diagnoses/<uuid>.<ext>`) — anything else is rejected. */
const KEY_PATTERN = /^[a-z]+\/[A-Za-z0-9-]+\.[a-z0-9]+$/;

router.get('/*', (req, res) => {
  const key = (req.params as Record<string, string>)[0] ?? '';
  const expires = Number(req.query.expires);
  const signature = String(req.query.signature ?? '');

  if (!KEY_PATTERN.test(key) || !verifySignedKey(key, expires, signature)) {
    res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'Invalid or expired link.' } });
    return;
  }

  const filePath = localFilePath(key);
  if (!filePath || !existsSync(filePath)) {
    res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'File not found.' } });
    return;
  }

  res.sendFile(filePath, { maxAge: '1h', immutable: true });
});

export default router;
