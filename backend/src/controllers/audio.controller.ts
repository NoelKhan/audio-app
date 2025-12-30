import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import AudioFile from '../models/AudioFile.model';
import fs from 'fs';
import path from 'path';

// @desc    Upload audio file
// @route   POST /api/audio/upload
// @access  Private
export const uploadAudioFile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ success: false, message: 'No file uploaded' });
      return;
    }

    const { title, artist, album, genre, duration, bpm, key, tags } = req.body;

    const audioFile = await AudioFile.create({
      userId: req.user!._id,
      title: title || req.file.originalname,
      artist,
      album,
      genre,
      duration: parseFloat(duration) || 0,
      fileName: req.file.filename,
      filePath: req.file.path,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      bpm: bpm ? parseInt(bpm) : undefined,
      key,
      tags: tags ? JSON.parse(tags) : []
    });

    res.status(201).json({
      success: true,
      data: audioFile
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all audio files for user
// @route   GET /api/audio
// @access  Private
export const getAudioFiles = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const audioFiles = await AudioFile.find({ userId: req.user!._id }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: audioFiles.length,
      data: audioFiles
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single audio file
// @route   GET /api/audio/:id
// @access  Private
export const getAudioFile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const audioFile = await AudioFile.findOne({
      _id: req.params.id,
      userId: req.user!._id
    });

    if (!audioFile) {
      res.status(404).json({ success: false, message: 'Audio file not found' });
      return;
    }

    res.json({
      success: true,
      data: audioFile
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update audio file metadata
// @route   PUT /api/audio/:id
// @access  Private
export const updateAudioFile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const audioFile = await AudioFile.findOneAndUpdate(
      { _id: req.params.id, userId: req.user!._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!audioFile) {
      res.status(404).json({ success: false, message: 'Audio file not found' });
      return;
    }

    res.json({
      success: true,
      data: audioFile
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete audio file
// @route   DELETE /api/audio/:id
// @access  Private
export const deleteAudioFile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const audioFile = await AudioFile.findOne({
      _id: req.params.id,
      userId: req.user!._id
    });

    if (!audioFile) {
      res.status(404).json({ success: false, message: 'Audio file not found' });
      return;
    }

    // Delete physical file
    if (fs.existsSync(audioFile.filePath)) {
      fs.unlinkSync(audioFile.filePath);
    }

    await audioFile.deleteOne();

    res.json({
      success: true,
      message: 'Audio file deleted successfully'
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
