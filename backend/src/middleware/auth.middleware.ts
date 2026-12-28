import type { Request } from 'express';
import jwt from 'jsonwebtoken';

import { jwtSecret } from '../config/env';
import { handle, HttpError } from '../http';
import type { IUser } from '../models/User.model';
import User from '../models/User.model';

export interface AuthRequest extends Request {
  user?: IUser;
}

const userIdFrom = (header: string | undefined): string => {
  const token = header?.match(/^Bearer (\S+)$/)?.[1];
  if (!token) {
    throw new HttpError(401, 'Not authorized, no token');
  }
  try {
    return (jwt.verify(token, jwtSecret(), { algorithms: ['HS256'] }) as { id: string }).id;
  } catch {
    throw new HttpError(401, 'Not authorized, invalid token');
  }
};

export const protect = handle(async (req, _res, next) => {
  const user = await User.findById(userIdFrom(req.headers.authorization));
  if (!user) {
    throw new HttpError(401, 'User not found');
  }
  req.user = user;
  next();
});
