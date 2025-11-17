import { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'crypto';

const REQUEST_ID_HEADER = process.env.REQUEST_ID_HEADER || 'X-Request-Id';

export function requestIdMiddleware(req: Request, res: Response, next: NextFunction) {
  const existing = req.header(REQUEST_ID_HEADER);
  const id = existing || randomUUID();

  (req as any).requestId = id;
  res.setHeader(REQUEST_ID_HEADER, id);

  next();
}



