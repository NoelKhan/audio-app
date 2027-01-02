import compression from 'compression';
import cors from 'cors';
import type { Application, Request } from 'express';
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

// A play link carries its ticket after the question mark, and whoever reads the log must not be able to use it.
morgan.token('url', (req: Request) => req.originalUrl.split('?')[0]);

export const createApp = (): Application => {
  jwtSecret(); // Refuse to start without a safe key.

  const app = express();
  app.set('trust proxy', trustedProxies());
  // A request sent before the last answer finished has no socket of its own yet, so it would never hear the connection
  // close and would keep its files and upload place. Browsers never send one.
  app.use((req, res, next) => (res.socket ? next() : req.socket.destroy()));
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
