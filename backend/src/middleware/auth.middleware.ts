import type { Request } from 'express';
import jwt from 'jsonwebtoken';

import { jwtSecret } from '../config/env';
import { handle, HttpError } from '../http';
import EndedLogin from '../models/EndedLogin.model';
import type { IUser } from '../models/User.model';
import User from '../models/User.model';

/** Which login a request uses: whose it is, its own id, and when it runs out (in seconds). */
export interface Login {
  id: string;
  jti: string;
  exp: number;
}

export interface AuthRequest extends Request {
  user?: IUser;
  login?: Login;
}

const loginFrom = (header: string | undefined): Login => {
  const token = header?.match(/^Bearer (\S+)$/)?.[1];
  if (!token) {
    throw new HttpError(401, 'Not authorized, no token');
  }
  let login: Partial<Login>;
  try {
    login = jwt.verify(token, jwtSecret(), { algorithms: ['HS256'] }) as Partial<Login>;
  } catch {
    throw new HttpError(401, 'Not authorized, invalid token');
  }
  // Without these, signing out could not cancel it. Logins made before they were added have to sign in again.
  if (!login.id || !login.jti || !login.exp) {
    throw new HttpError(401, 'Not authorized, invalid token');
  }
  return login as Login;
};

export const protect = handle(async (req, _res, next) => {
  const login = loginFrom(req.headers.authorization);
  const [user, ended] = await Promise.all([User.findById(login.id), EndedLogin.exists({ _id: login.jti })]);
  if (ended) {
    throw new HttpError(401, 'Not authorized, signed out');
  }
  if (!user) {
    throw new HttpError(401, 'User not found');
  }
  req.user = user;
  req.login = login;
  next();
});
