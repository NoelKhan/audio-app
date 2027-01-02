import { randomUUID } from 'crypto';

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

/** Whose login this is. Refuses one that was ended by signing out. */
const userOf = async (login: Pick<Login, 'id' | 'jti'>): Promise<IUser> => {
  const [user, ended] = await Promise.all([User.findById(login.id), EndedLogin.exists({ _id: login.jti })]);
  if (ended) {
    throw new HttpError(401, 'Not authorized, signed out');
  }
  if (!user) {
    throw new HttpError(401, 'User not found');
  }
  return user;
};

export const protect = handle(async (req, _res, next) => {
  const login = loginFrom(req.headers.authorization);
  req.user = await userOf(login);
  req.login = login;
  next();
});

const PLAY = 'play';
const PLAY_SECONDS = 12 * 60 * 60;

/** What a ticket says. Its names differ from a login's on purpose, so neither can be used as the other. */
interface Ticket {
  track: string;
  owner: string;
  login: string;
  nonce: string; // Makes each ticket different; a player ignores an address it already has.
}

/**
 * A browser's player cannot send a login, so it gets a ticket in the address instead. A ticket only plays one track,
 * and ends with the login it was made with or after 12 hours, whichever comes first.
 */
export const playTicket = (login: Login, track: string): string => {
  const ticket: Ticket = { track, owner: login.id, login: login.jti, nonce: randomUUID() };
  const exp = Math.min(login.exp, Math.floor(Date.now() / 1000) + PLAY_SECONDS);
  return jwt.sign({ ...ticket, exp }, jwtSecret(), { audience: PLAY });
};

/** Lets a request in by its ticket, for the track named in its address. */
export const protectByTicket = handle(async (req, _res, next) => {
  let ticket: Ticket;
  try {
    const options = { algorithms: ['HS256' as const], audience: PLAY };
    ticket = jwt.verify(String(req.query.ticket), jwtSecret(), options) as unknown as Ticket;
  } catch {
    throw new HttpError(401, 'This play link is not valid, or has run out');
  }
  if (ticket.track !== req.params.id) {
    throw new HttpError(401, 'This play link is for another track');
  }
  req.user = await userOf({ id: ticket.owner, jti: ticket.login });
  next();
});
