import mongoose from 'mongoose';

export const connectDB = async (): Promise<void> => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/my-personal-dj', {
    serverSelectionTimeoutMS: 5000,
  });
  mongoose.connection.on('error', (err) => console.error('MongoDB connection error:', err));
};
