import fs from 'fs/promises';
import path from 'path';

import { audioTypeOf } from '../audioType';
import { downloadStallMs, maxStoragePerUser, uploadDir } from '../config/env';
import { handle, HttpError, idParam, pick } from '../http';
import { playTicket } from '../middleware/auth.middleware';
import type { AuthRequest } from '../middleware/auth.middleware';
import { inTurn, notEnoughRoom } from '../middleware/limits.middleware';
import { WRONG_TYPE } from '../middleware/upload.middleware';
import AudioFile, { storageUsed } from '../models/AudioFile.model';
import type { IAudioFile } from '../models/AudioFile.model';
import Playlist from '../models/Playlist.model';
import Project from '../models/Project.model';

const EDITABLE = ['title', 'artist', 'album', 'genre', 'bpm', 'key', 'tags'] as const;

// Players stop downloads part way all the time. Nothing went wrong then, and there is nobody left to tell.
const CALLER_LEFT = ['ECONNABORTED', 'ECONNRESET', 'EPIPE'];

// Built from our own folder and a bare name, so no stored value can point anywhere else.
const fileOnDisk = (fileName: string): string => path.join(uploadDir(), path.basename(fileName));

const parseTags = (tags: unknown): string[] => {
  if (!tags) {
    return [];
  }
  try {
    const list = JSON.parse(String(tags));
    if (Array.isArray(list) && list.every((t) => typeof t === 'string')) {
      return list;
    }
  } catch {
    // Reported below.
  }
  throw new HttpError(400, 'tags must be a JSON list of words');
};

const findOwn = async (req: AuthRequest): Promise<IAudioFile> => {
  const track = await AudioFile.findOne({ _id: idParam(req), userId: req.user!._id });
  if (!track) {
    throw new HttpError(404, 'Audio file not found');
  }
  return track;
};

const parseDuration = (duration: unknown): number => {
  if (duration === undefined || duration === '') {
    return 0;
  }
  const seconds = typeof duration === 'string' ? Number(duration) : NaN;
  if (!Number.isFinite(seconds) || seconds < 0) {
    throw new HttpError(400, 'duration must be a number of seconds');
  }
  return seconds;
};

export const uploadAudioFile = handle(async (req, res) => {
  const file = req.file;
  if (!file) {
    throw new HttpError(400, 'No file uploaded');
  }
  const userId = req.user!._id;
  try {
    const mimeType = await audioTypeOf(file.path);
    if (!mimeType) {
      throw new HttpError(400, WRONG_TYPE);
    }
    const details = {
      ...pick(req.body, ['artist', 'album', 'genre', 'key']),
      userId,
      title: req.body.title || path.parse(file.originalname).name,
      duration: parseDuration(req.body.duration),
      bpm: req.body.bpm || undefined,
      tags: parseTags(req.body.tags),
      fileName: file.filename,
      fileSize: file.size,
      mimeType,
    };
    const track = await inTurn(userId.toString(), async () => {
      if ((await storageUsed(userId)) + file.size > maxStoragePerUser()) {
        throw notEnoughRoom();
      }
      return AudioFile.create(details);
    });
    res.status(201).json({ success: true, data: track });
  } catch (err) {
    await fs.rm(file.path, { force: true });
    throw err;
  }
});

export const getAudioFiles = handle(async (req, res) => {
  const tracks = await AudioFile.find({ userId: req.user!._id }).sort({ createdAt: -1 });
  res.json({ success: true, count: tracks.length, data: tracks });
});

export const getAudioFile = handle(async (req, res) => {
  res.json({ success: true, data: await findOwn(req) });
});

export const getPlayLink = handle(async (req, res) => {
  const track = await findOwn(req);
  // The player cannot show the server's reason for a failure, so a lost file is reported here.
  await fs.access(fileOnDisk(track.fileName)).catch(() => {
    throw new HttpError(404, 'The sound of this track is missing on the server');
  });
  const id = track._id.toString();
  res.set('Cache-Control', 'private, no-store');
  res.json({ success: true, data: { url: `/api/audio/${id}/play?ticket=${playTicket(req.login!, id)}` } });
});

export const streamAudioFile = handle(async (req, res, next) => {
  const track = await findOwn(req);
  // A download nobody reads would keep even a deleted file on disk. Any progress starts the wait again.
  res.setTimeout(downloadStallMs(), () => res.destroy());
  // express answers Range requests itself.
  res.sendFile(
    path.basename(track.fileName),
    {
      root: uploadDir(),
      cacheControl: false,
      headers: { 'Content-Type': track.mimeType, 'Cache-Control': 'private, no-store' },
    },
    (err) => err && !CALLER_LEFT.includes((err as NodeJS.ErrnoException).code ?? '') && next(err)
  );
});

export const updateAudioFile = handle(async (req, res) => {
  const track = await findOwn(req);
  track.set(pick(req.body, EDITABLE));
  await track.save();
  res.json({ success: true, data: track });
});

export const deleteAudioFile = handle(async (req, res) => {
  const track = await findOwn(req);
  await fs.rm(fileOnDisk(track.fileName), { force: true });
  await Promise.all([
    Playlist.updateMany({ tracks: track._id }, { $pull: { tracks: track._id } }),
    Project.updateMany(
      { 'tracks.audioFileId': track._id },
      { $unset: { 'tracks.$[t].audioFileId': 1 } },
      {
        arrayFilters: [{ 't.audioFileId': track._id }],
      }
    ),
  ]);
  await track.deleteOne();
  res.json({ success: true, message: 'Audio file deleted successfully' });
});
