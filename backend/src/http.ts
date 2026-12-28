import type { NextFunction, Request, Response } from 'express';
import { isValidObjectId } from 'mongoose';

import type { AuthRequest } from './middleware/auth.middleware';

/** An error whose message is safe to show to the caller. */
export class HttpError extends Error {
  constructor(
    public statusCode: number,
    message: string
  ) {
    super(message);
  }
}

/** Passes a rejected handler on to the error middleware. */
export const handle =
  (fn: (req: AuthRequest, res: Response, next: NextFunction) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction): void => {
    fn(req, res, next).catch(next);
  };

/** Copies only the named fields, so a request can never set anything else, such as the owner. */
export const pick = (body: unknown, fields: readonly string[]): Record<string, unknown> => {
  const source = (body ?? {}) as Record<string, unknown>;
  return Object.fromEntries(fields.filter((f) => source[f] !== undefined).map((f) => [f, source[f]]));
};

/** Reads an id from the address; a malformed one cannot belong to anything. */
export const idParam = (req: Request, name = 'id'): string => {
  const id = req.params[name];
  if (typeof id !== 'string' || !isValidObjectId(id)) {
    throw new HttpError(404, 'Not found');
  }
  return id;
};

/** Requires plain text, so a database query such as {"$gt": ""} cannot stand in for it. */
export const text = (body: unknown, field: string): string => {
  const value = ((body ?? {}) as Record<string, unknown>)[field];
  if (typeof value !== 'string' || !value.trim()) {
    throw new HttpError(400, `${field} is required`);
  }
  return value;
};
