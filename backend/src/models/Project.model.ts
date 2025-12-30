import mongoose, { Document, Schema } from 'mongoose';

export interface ITrack {
  id: string;
  audioFileId?: mongoose.Types.ObjectId;
  type: 'audio' | 'synth' | 'drum';
  name: string;
  volume: number;
  pan: number;
  muted: boolean;
  solo: boolean;
  effects: {
    reverb: number;
    delay: number;
    distortion: number;
    eq: {
      low: number;
      mid: number;
      high: number;
    };
  };
  notes?: {
    time: number;
    pitch: number;
    duration: number;
    velocity: number;
  }[];
}

export interface IProject extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  bpm: number;
  timeSignature: string;
  key: string;
  tracks: ITrack[];
  masterVolume: number;
  createdAt: Date;
  updatedAt: Date;
}

const TrackSchema = new Schema({
  id: { type: String, required: true },
  audioFileId: { type: Schema.Types.ObjectId, ref: 'AudioFile' },
  type: { 
    type: String, 
    enum: ['audio', 'synth', 'drum'],
    required: true
  },
  name: { type: String, required: true },
  volume: { type: Number, default: 0.8, min: 0, max: 1 },
  pan: { type: Number, default: 0, min: -1, max: 1 },
  muted: { type: Boolean, default: false },
  solo: { type: Boolean, default: false },
  effects: {
    reverb: { type: Number, default: 0, min: 0, max: 1 },
    delay: { type: Number, default: 0, min: 0, max: 1 },
    distortion: { type: Number, default: 0, min: 0, max: 1 },
    eq: {
      low: { type: Number, default: 0, min: -12, max: 12 },
      mid: { type: Number, default: 0, min: -12, max: 12 },
      high: { type: Number, default: 0, min: -12, max: 12 }
    }
  },
  notes: [{
    time: { type: Number, required: true },
    pitch: { type: Number, required: true },
    duration: { type: Number, required: true },
    velocity: { type: Number, default: 0.8, min: 0, max: 1 }
  }]
}, { _id: false });

const ProjectSchema = new Schema<IProject>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    name: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
      maxlength: [100, 'Project name cannot exceed 100 characters']
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters']
    },
    bpm: {
      type: Number,
      required: true,
      default: 120,
      min: 20,
      max: 300
    },
    timeSignature: {
      type: String,
      default: '4/4'
    },
    key: {
      type: String,
      default: 'C'
    },
    tracks: [TrackSchema],
    masterVolume: {
      type: Number,
      default: 0.8,
      min: 0,
      max: 1
    }
  },
  {
    timestamps: true
  }
);

// Index for user projects
ProjectSchema.index({ userId: 1, updatedAt: -1 });

export default mongoose.model<IProject>('Project', ProjectSchema);
