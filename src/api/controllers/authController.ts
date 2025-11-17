import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { logger } from '../../lib/logger';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@example.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'ChangeMe123!';
const JWT_SECRET = process.env.JWT_SECRET || 'change_me';

const ACCESS_EXPIRES_IN = '15m';
const REFRESH_EXPIRES_IN = '30d';

export async function login(req: Request, res: Response) {
  const { email, password } = req.body as { email?: string; password?: string };

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  // Debug: log what we're comparing (don't log actual password in production)
  logger.info(
    {
      receivedEmail: email,
      expectedEmail: ADMIN_EMAIL,
      emailMatch: email === ADMIN_EMAIL,
      passwordLength: password?.length,
    },
    'Login attempt'
  );

  // For now, compare with env-seeded admin; later this will query MSSQL.
  if (email !== ADMIN_EMAIL) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const passwordMatch =
    ADMIN_PASSWORD.startsWith('$2b$') || ADMIN_PASSWORD.startsWith('$2a$')
      ? await bcrypt.compare(password, ADMIN_PASSWORD)
      : password === ADMIN_PASSWORD;

  if (!passwordMatch) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const user = { id: 'admin-env', email: ADMIN_EMAIL, role: 'admin' as const };

  const accessToken = jwt.sign(
    { sub: user.id, role: user.role },
    JWT_SECRET,
    { expiresIn: ACCESS_EXPIRES_IN }
  );

  const refreshToken = jwt.sign(
    { sub: user.id, type: 'refresh' },
    JWT_SECRET,
    { expiresIn: REFRESH_EXPIRES_IN }
  );

  logger.info({ userId: user.id }, 'Admin login successful');

  return res.json({
    user,
    accessToken,
    refreshToken,
  });
}



