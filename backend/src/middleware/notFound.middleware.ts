import type { Request, Response, NextFunction } from 'express';

import { HttpError } from '../http';

export const notFound = (req: Request, _res: Response, next: NextFunction): void => {
  next(new HttpError(404, `Not Found - ${req.originalUrl}`));
};
