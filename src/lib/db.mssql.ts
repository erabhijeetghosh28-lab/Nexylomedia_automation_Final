import sql from 'mssql';
import { config } from '../config/config';
import { logger } from './logger';

let pool: sql.ConnectionPool | null = null;

export async function getDbPool(): Promise<sql.ConnectionPool> {
  if (pool) return pool;

  try {
    pool = await sql.connect({
      user: config.mssql.user,
      password: config.mssql.password,
      server: config.mssql.host,
      port: config.mssql.port,
      database: config.mssql.db,
      options: {
        trustServerCertificate: true,
      },
    });
    logger.info('Connected to MSSQL');
    return pool;
  } catch (err) {
    logger.error({ err }, 'Error connecting to MSSQL');
    throw err;
  }
}

export { sql };



