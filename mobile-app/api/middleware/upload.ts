/**
 * File upload middleware (multer, in-memory). Validates MIME type and size; the service layer
 * additionally verifies the file header signature before storing (.agent/rules/security.md).
 * Files are kept in memory only long enough to scan and forward to isolated storage.
 */

import multer from 'multer';

import { ApiErrorCode } from '@shared/constants/ERROR_CODES';
import {
  ACCEPTED_IMAGE_MIME_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  MAX_IMAGES_PER_DIAGNOSIS,
} from '@shared/constants/UPLOAD';

import { AppError } from '../utils/AppError';

import type { Request } from 'express';

const storage = multer.memoryStorage();

const uploader = multer({
  storage,
  limits: { fileSize: MAX_IMAGE_SIZE_BYTES, files: MAX_IMAGES_PER_DIAGNOSIS },
  fileFilter: (_req: Request, file, cb) => {
    if (!(ACCEPTED_IMAGE_MIME_TYPES as readonly string[]).includes(file.mimetype)) {
      cb(
        new AppError(
          ApiErrorCode.INVALID_FILE_FORMAT,
          'Unsupported file type. Please upload a JPG, PNG, or WEBP image.'
        )
      );
      return;
    }
    cb(null, true);
  },
});

/** Accept 1–5 images under the `images` form field. */
export const uploadImages = uploader.array('images', MAX_IMAGES_PER_DIAGNOSIS);
