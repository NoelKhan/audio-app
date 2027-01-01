import type { Document } from 'mongoose';
import mongoose, { Schema } from 'mongoose';

export interface IAudioFile extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  artist?: string;
  album?: string;
  genre?: string;
  duration: number; // in seconds
  fileName: string;
  fileSize: number; // in bytes
  mimeType: string;
  waveformData?: number[]; // For visualization
  bpm?: number;
  key?: string;
  tags: string[];
  isProcessed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AudioFileSchema = new Schema<IAudioFile>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    artist: {
      type: String,
      trim: true,
    },
    album: {
      type: String,
      trim: true,
    },
    genre: {
      type: String,
      trim: true,
    },
    duration: {
      type: Number,
      required: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    fileSize: {
      type: Number,
      required: true,
    },
    mimeType: {
      type: String,
      required: true,
      enum: ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp4', 'audio/flac'],
    },
    waveformData: {
      type: [Number],
      default: [],
    },
    bpm: {
      type: Number,
      min: 0,
      max: 300,
    },
    key: {
      type: String,
    },
    tags: {
      type: [String],
      default: [],
    },
    isProcessed: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for better query performance
AudioFileSchema.index({ userId: 1, createdAt: -1 });
AudioFileSchema.index({ title: 'text', artist: 'text', album: 'text' });

const AudioFile = mongoose.model<IAudioFile>('AudioFile', AudioFileSchema);

/** Bytes of audio a user has stored. Added up each time, so it cannot drift from what is really there. */
export const storageUsed = async (userId: unknown): Promise<number> => {
  const [total] = await AudioFile.aggregate<{ bytes: number }>([
    { $match: { userId } },
    { $group: { _id: null, bytes: { $sum: '$fileSize' } } },
  ]);
  return total?.bytes ?? 0;
};

export default AudioFile;
