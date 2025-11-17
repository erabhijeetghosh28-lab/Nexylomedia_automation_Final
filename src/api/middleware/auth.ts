import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { logger } from '../../lib/logger';

const JWT_SECRET = process.env.JWT_SECRET || 'change_me';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    role: 'admin' | 'client' | 'ops';
  };
}

export function authenticateToken(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { sub: string; role: string };
    req.user = {
      id: decoded.sub,
      role: decoded.role as 'admin' | 'client' | 'ops',
    };
    next();
  } catch (err) {
    logger.warn({ err }, 'Invalid token');
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
}

export function requireRole(...allowedRoles: ('admin' | 'client' | 'ops')[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      logger.warn({ userId: req.user.id, role: req.user.role, required: allowedRoles }, 'Access denied');
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    next();
  };
}

