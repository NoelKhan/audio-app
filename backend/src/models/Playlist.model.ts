import mongoose, { Document, Schema } from 'mongoose';

export interface IPlaylist extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  tracks: mongoose.Types.ObjectId[];
  coverImage?: string;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const PlaylistSchema = new Schema<IPlaylist>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    name: {
      type: String,
      required: [true, 'Playlist name is required'],
      trim: true,
      maxlength: [100, 'Playlist name cannot exceed 100 characters']
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters']
    },
    tracks: [{
      type: Schema.Types.ObjectId,
      ref: 'AudioFile'
    }],
    coverImage: {
      type: String
    },
    isPublic: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

// Index for user playlists
PlaylistSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model<IPlaylist>('Playlist', PlaylistSchema);
