import mongoose, { Document, Schema } from 'mongoose';

export interface IAudioFile extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  artist?: string;
  album?: string;
  genre?: string;
  duration: number; // in seconds
  fileName: string;
  filePath: string;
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
      index: true
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true
    },
    artist: {
      type: String,
      trim: true
    },
    album: {
      type: String,
      trim: true
    },
    genre: {
      type: String,
      trim: true
    },
    duration: {
      type: Number,
      required: true
    },
    fileName: {
      type: String,
      required: true
    },
    filePath: {
      type: String,
      required: true
    },
    fileSize: {
      type: Number,
      required: true
    },
    mimeType: {
      type: String,
      required: true,
      enum: ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp4', 'audio/flac']
    },
    waveformData: {
      type: [Number],
      default: []
    },
    bpm: {
      type: Number,
      min: 0,
      max: 300
    },
    key: {
      type: String
    },
    tags: {
      type: [String],
      default: []
    },
    isProcessed: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

// Indexes for better query performance
AudioFileSchema.index({ userId: 1, createdAt: -1 });
AudioFileSchema.index({ title: 'text', artist: 'text', album: 'text' });

export default mongoose.model<IAudioFile>('AudioFile', AudioFileSchema);
