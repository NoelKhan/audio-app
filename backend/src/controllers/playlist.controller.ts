import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import Playlist from '../models/Playlist.model';

// @desc    Create new playlist
// @route   POST /api/playlists
// @access  Private
export const createPlaylist = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const playlist = await Playlist.create({
      ...req.body,
      userId: req.user!._id
    });

    res.status(201).json({
      success: true,
      data: playlist
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all playlists for user
// @route   GET /api/playlists
// @access  Private
export const getPlaylists = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const playlists = await Playlist.find({ userId: req.user!._id })
      .populate('tracks')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: playlists.length,
      data: playlists
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single playlist
// @route   GET /api/playlists/:id
// @access  Private
export const getPlaylist = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const playlist = await Playlist.findOne({
      _id: req.params.id,
      userId: req.user!._id
    }).populate('tracks');

    if (!playlist) {
      res.status(404).json({ success: false, message: 'Playlist not found' });
      return;
    }

    res.json({
      success: true,
      data: playlist
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update playlist
// @route   PUT /api/playlists/:id
// @access  Private
export const updatePlaylist = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const playlist = await Playlist.findOneAndUpdate(
      { _id: req.params.id, userId: req.user!._id },
      req.body,
      { new: true, runValidators: true }
    ).populate('tracks');

    if (!playlist) {
      res.status(404).json({ success: false, message: 'Playlist not found' });
      return;
    }

    res.json({
      success: true,
      data: playlist
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete playlist
// @route   DELETE /api/playlists/:id
// @access  Private
export const deletePlaylist = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const playlist = await Playlist.findOneAndDelete({
      _id: req.params.id,
      userId: req.user!._id
    });

    if (!playlist) {
      res.status(404).json({ success: false, message: 'Playlist not found' });
      return;
    }

    res.json({
      success: true,
      message: 'Playlist deleted successfully'
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add track to playlist
// @route   POST /api/playlists/:id/tracks/:trackId
// @access  Private
export const addTrackToPlaylist = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const playlist = await Playlist.findOne({
      _id: req.params.id,
      userId: req.user!._id
    });

    if (!playlist) {
      res.status(404).json({ success: false, message: 'Playlist not found' });
      return;
    }

    // Add track if not already in playlist
    if (!playlist.tracks.includes(req.params.trackId as any)) {
      playlist.tracks.push(req.params.trackId as any);
      await playlist.save();
    }

    await playlist.populate('tracks');

    res.json({
      success: true,
      data: playlist
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Remove track from playlist
// @route   DELETE /api/playlists/:id/tracks/:trackId
// @access  Private
export const removeTrackFromPlaylist = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const playlist = await Playlist.findOne({
      _id: req.params.id,
      userId: req.user!._id
    });

    if (!playlist) {
      res.status(404).json({ success: false, message: 'Playlist not found' });
      return;
    }

    playlist.tracks = playlist.tracks.filter(
      track => track.toString() !== req.params.trackId
    );
    await playlist.save();
    await playlist.populate('tracks');

    res.json({
      success: true,
      data: playlist
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
