import { rateLimit } from 'express-rate-limit';
import type { RateLimitRequestHandler } from 'express-rate-limit';

import { maxStoragePerUser, signInLimit, signUpLimit } from '../config/env';
import { handle, HttpError } from '../http';
import { storageUsed } from '../models/AudioFile.model';

const MINUTE = 60_000;
const UPLOADS_AT_ONCE = 3;

// Counted per network address, not per account, so a stranger's guesses cannot lock the owner out.
// The counts are kept in memory: they start again with the server and are not shared between servers.
const perAddress = (limit: number, windowMs: number, skipSuccessfulRequests: boolean): RateLimitRequestHandler =>
  rateLimit({
    limit,
    windowMs,
    skipSuccessfulRequests,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, _res, next) => next(new HttpError(429, 'Too many attempts from this network. Try again later.')),
  });

/** Only failed sign-ins count. */
export const limitSignIn = perAddress(signInLimit(), 15 * MINUTE, true);
export const limitSignUp = perAddress(signUpLimit(), 60 * MINUTE, false);

const size = (bytes: number): string =>
  bytes >= 1e9 ? `${+(bytes / 1e9).toFixed(1)} GB` : `${Math.floor(bytes / 1e6)} MB`;

export const libraryFull = (): HttpError =>
  new HttpError(413, `Your library is full: it holds up to ${size(maxStoragePerUser())}. Delete a track to make room.`);

const openUploads = new Map<string, number>();

/**
 * Turns an upload away before its file is read. Files still arriving are not in the library yet, so the number
 * arriving at once is limited too; otherwise one user could fill the disk with them.
 */
export const limitUploads = handle(async (req, res, next) => {
  const id = req.user!._id.toString();
  const open = openUploads.get(id) ?? 0;
  if (open >= UPLOADS_AT_ONCE) {
    throw new HttpError(429, `You can upload ${UPLOADS_AT_ONCE} files at a time. Try again when one has finished.`);
  }
  openUploads.set(id, open + 1);
  res.once('close', () => {
    const left = (openUploads.get(id) ?? 1) - 1;
    if (left > 0) {
      openUploads.set(id, left);
    } else {
      openUploads.delete(id);
    }
  });
  if ((await storageUsed(req.user!._id)) >= maxStoragePerUser()) {
    throw libraryFull();
  }
  next();
});
