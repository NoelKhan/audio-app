import fs from 'fs/promises';
import path from 'path';

import { maxStoragePerUser, uploadDir } from '../config/env';
import { handle, HttpError, idParam, pick } from '../http';
import type { AuthRequest } from '../middleware/auth.middleware';
import { libraryFull } from '../middleware/limits.middleware';
import { storedMimeType } from '../middleware/upload.middleware';
import AudioFile, { storageUsed } from '../models/AudioFile.model';
import type { IAudioFile } from '../models/AudioFile.model';
import Playlist from '../models/Playlist.model';
import Project from '../models/Project.model';

const EDITABLE = ['title', 'artist', 'album', 'genre', 'bpm', 'key', 'tags'] as const;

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
  let track: IAudioFile | undefined;
  try {
    track = await AudioFile.create({
      ...pick(req.body, ['artist', 'album', 'genre', 'key']),
      userId: req.user!._id,
      title: req.body.title || path.parse(file.originalname).name,
      duration: parseDuration(req.body.duration),
      bpm: req.body.bpm || undefined,
      tags: parseTags(req.body.tags),
      fileName: file.filename,
      fileSize: file.size,
      mimeType: storedMimeType(file.mimetype),
    });
    // Checked after saving, so of several uploads arriving together the last always sees the others.
    if ((await storageUsed(req.user!._id)) > maxStoragePerUser()) {
      throw libraryFull();
    }
    res.status(201).json({ success: true, data: track });
  } catch (err) {
    await fs.rm(file.path, { force: true });
    await track?.deleteOne();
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

export const streamAudioFile = handle(async (req, res, next) => {
  const track = await findOwn(req);
  // express answers Range requests itself.
  res.sendFile(
    path.basename(track.fileName),
    {
      root: uploadDir(),
      cacheControl: false,
      headers: { 'Content-Type': track.mimeType, 'Cache-Control': 'private, no-store' },
    },
    (err) => err && next(err)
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
