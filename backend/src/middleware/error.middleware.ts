import { STATUS_CODES } from 'http';

import type { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import multer from 'multer';

const describe = (err: any): { status: number; message: string } => {
  if (err instanceof mongoose.Error.ValidationError || err instanceof mongoose.Error.CastError) {
    return { status: 400, message: err.message };
  }
  if (err instanceof multer.MulterError) {
    return { status: err.code === 'LIMIT_FILE_SIZE' ? 413 : 400, message: err.message };
  }
  if (err?.code === 11000) {
    return { status: 409, message: 'That username or email is already taken' };
  }
  const status = err?.statusCode ?? err?.status;
  if (status >= 400 && status < 500) {
    // expose is false when the message holds details such as a path on the server.
    return { status, message: err.expose === false ? (STATUS_CODES[status] ?? 'Bad request') : err.message };
  }
  return { status: 500, message: 'Something went wrong on the server' };
};

export const errorHandler = (err: unknown, _req: Request, res: Response, next: NextFunction): void => {
  if (res.headersSent) {
    return next(err);
  }
  const { status, message } = describe(err);
  if (status === 500) {
    console.error(err);
  }
  res.status(status).json({ success: false, message });
};
