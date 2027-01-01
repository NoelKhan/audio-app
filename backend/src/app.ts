import compression from 'compression';
import cors from 'cors';
import type { Application } from 'express';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';

import { jwtSecret, trustedProxies } from './config/env';
import { errorHandler } from './middleware/error.middleware';
import { notFound } from './middleware/notFound.middleware';
import audioRoutes from './routes/audio.routes';
import authRoutes from './routes/auth.routes';
import playlistRoutes from './routes/playlist.routes';
import projectRoutes from './routes/project.routes';
import userRoutes from './routes/user.routes';

export const createApp = (): Application => {
  jwtSecret(); // Refuse to start without a safe key.

  const app = express();
  app.set('trust proxy', trustedProxies());
  app.use(helmet());
  app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:3000' }));
  app.use(compression());
  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan('dev'));
  }
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', message: 'My Personal DJ API is running' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/audio', audioRoutes);
  app.use('/api/projects', projectRoutes);
  app.use('/api/playlists', playlistRoutes);
  app.use('/api/users', userRoutes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
};
