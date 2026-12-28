import { handle, HttpError, idParam, pick } from '../http';
import { requireOwnTracks } from './ownTracks';
import type { AuthRequest } from '../middleware/auth.middleware';
import Playlist from '../models/Playlist.model';
import type { IPlaylist } from '../models/Playlist.model';

const EDITABLE = ['name', 'description', 'tracks', 'coverImage'] as const;

const fieldsFrom = async (req: AuthRequest): Promise<Record<string, unknown>> => {
  const fields = pick(req.body, EDITABLE);
  if (fields.tracks !== undefined) {
    if (!Array.isArray(fields.tracks)) {
      throw new HttpError(400, 'tracks must be a list');
    }
    await requireOwnTracks(req.user!._id, fields.tracks);
  }
  return fields;
};

const findOwn = async (req: AuthRequest): Promise<IPlaylist> => {
  const playlist = await Playlist.findOne({ _id: idParam(req), userId: req.user!._id });
  if (!playlist) {
    throw new HttpError(404, 'Playlist not found');
  }
  return playlist;
};

// Populates only the owner's tracks, which also covers lists saved before ownership was checked.
const ownTracks = (req: AuthRequest) => ({ path: 'tracks', match: { userId: req.user!._id } });

export const createPlaylist = handle(async (req, res) => {
  const playlist = await Playlist.create({ ...(await fieldsFrom(req)), userId: req.user!._id });
  res.status(201).json({ success: true, data: playlist });
});

export const getPlaylists = handle(async (req, res) => {
  const playlists = await Playlist.find({ userId: req.user!._id }).populate(ownTracks(req)).sort({ createdAt: -1 });
  res.json({ success: true, count: playlists.length, data: playlists });
});

export const getPlaylist = handle(async (req, res) => {
  const playlist = await findOwn(req);
  res.json({ success: true, data: await playlist.populate(ownTracks(req)) });
});

export const updatePlaylist = handle(async (req, res) => {
  const playlist = await findOwn(req);
  playlist.set(await fieldsFrom(req));
  await playlist.save();
  res.json({ success: true, data: await playlist.populate(ownTracks(req)) });
});

export const deletePlaylist = handle(async (req, res) => {
  await (await findOwn(req)).deleteOne();
  res.json({ success: true, message: 'Playlist deleted successfully' });
});

export const addTrackToPlaylist = handle(async (req, res) => {
  const playlist = await findOwn(req);
  const trackId = idParam(req, 'trackId');
  await requireOwnTracks(req.user!._id, [trackId]).catch(() => {
    throw new HttpError(404, 'Audio file not found');
  });
  playlist.tracks.addToSet(trackId);
  await playlist.save();
  res.json({ success: true, data: await playlist.populate(ownTracks(req)) });
});

export const removeTrackFromPlaylist = handle(async (req, res) => {
  const playlist = await findOwn(req);
  playlist.tracks.pull(idParam(req, 'trackId'));
  await playlist.save();
  res.json({ success: true, data: await playlist.populate(ownTracks(req)) });
});
