import { randomUUID } from 'crypto';
import fs from 'fs';
import path from 'path';

import type { RequestHandler } from 'express';
import multer from 'multer';

import { maxFileSize, uploadDir } from '../config/env';
import { HttpError } from '../http';

export const WRONG_TYPE = 'Only MP3, WAV, OGG, M4A and FLAC files can be uploaded';

// Browsers name the same format differently.
const TYPES = new Set([
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/wave',
  'audio/x-wav',
  'audio/vnd.wave',
  'audio/ogg',
  'application/ogg',
  'audio/mp4',
  'audio/x-m4a',
  'audio/flac',
  'audio/x-flac',
]);
const EXTENSIONS = new Set(['.mp3', '.wav', '.ogg', '.m4a', '.flac']);

/**
 * Turns away what does not even claim to be audio, before it is stored. A browser that does not know a file's type
 * sends a general one; only then does the file's name count. What the file really is gets checked once it is here.
 */
const claimsToBeAudio = (file: Express.Multer.File): boolean =>
  file.mimetype === 'application/octet-stream'
    ? EXTENSIONS.has(path.extname(file.originalname).toLowerCase())
    : TYPES.has(file.mimetype);

const upload = multer({
  defParamCharset: 'utf8',
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => {
      const dir = uploadDir();
      fs.mkdir(dir, { recursive: true }, (err) => cb(err, dir));
    },
    filename: (_req, _file, cb) => cb(null, randomUUID()),
  }),
  fileFilter: (_req, file, cb) => {
    if (claimsToBeAudio(file)) {
      cb(null, true);
    } else {
      cb(new HttpError(400, WRONG_TYPE));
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
