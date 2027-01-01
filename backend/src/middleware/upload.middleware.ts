import { randomUUID } from 'crypto';
import fs from 'fs';

import type { RequestHandler } from 'express';
import multer from 'multer';

import { maxFileSize, uploadDir } from '../config/env';
import { HttpError } from '../http';

// Browsers name the same format differently; each name maps to the one we store.
const FORMATS: Record<string, { mimeType: string; extension: string }> = {
  'audio/mpeg': { mimeType: 'audio/mpeg', extension: '.mp3' },
  'audio/mp3': { mimeType: 'audio/mpeg', extension: '.mp3' },
  'audio/wav': { mimeType: 'audio/wav', extension: '.wav' },
  'audio/wave': { mimeType: 'audio/wav', extension: '.wav' },
  'audio/x-wav': { mimeType: 'audio/wav', extension: '.wav' },
  'audio/vnd.wave': { mimeType: 'audio/wav', extension: '.wav' },
  'audio/ogg': { mimeType: 'audio/ogg', extension: '.ogg' },
  'application/ogg': { mimeType: 'audio/ogg', extension: '.ogg' },
  'audio/mp4': { mimeType: 'audio/mp4', extension: '.m4a' },
  'audio/x-m4a': { mimeType: 'audio/mp4', extension: '.m4a' },
  'audio/flac': { mimeType: 'audio/flac', extension: '.flac' },
  'audio/x-flac': { mimeType: 'audio/flac', extension: '.flac' },
};

export const storedMimeType = (sent: string): string => FORMATS[sent].mimeType;

const upload = multer({
  defParamCharset: 'utf8',
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => {
      const dir = uploadDir();
      fs.mkdir(dir, { recursive: true }, (err) => cb(err, dir));
    },
    filename: (_req, file, cb) => cb(null, `${randomUUID()}${FORMATS[file.mimetype].extension}`),
  }),
  fileFilter: (_req, file, cb) => {
    if (Object.hasOwn(FORMATS, file.mimetype)) {
      cb(null, true);
    } else {
      cb(new HttpError(400, 'Only MP3, WAV, OGG, M4A and FLAC files can be uploaded'));
    }
  },
  // Text fields are held in memory, so they are limited too. A name like tags[4000000000] would build a list that long.
  limits: { fileSize: maxFileSize(), files: 1, fields: 10, fieldSize: 10_000, fieldNestingDepth: 0 },
}).single('audio');

// The form parser reports a broken form as a plain Error; everything else keeps its own type or code.
const isBrokenForm = (err: unknown): boolean => err instanceof Error && err.constructor === Error && !('code' in err);

export const uploadAudio: RequestHandler = (req, res, next) =>
  upload(req, res, (err: unknown) =>
    next(isBrokenForm(err) ? new HttpError(400, 'The upload is not a valid form') : err)
  );
