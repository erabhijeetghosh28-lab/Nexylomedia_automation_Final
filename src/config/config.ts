import dotenv from 'dotenv';

dotenv.config();

export const config = {
  env: process.env.ENV || 'local',
  port: Number(process.env.PORT || 4000),
  requestIdHeader: process.env.REQUEST_ID_HEADER || 'X-Request-Id',
  mssql: {
    host: process.env.MSSQL_HOST || 'localhost',
    port: Number(process.env.MSSQL_PORT || 1433),
    user: process.env.MSSQL_USER || 'sa',
    password: process.env.MSSQL_PASSWORD || 'YourStrong!Passw0rd',
    db: process.env.MSSQL_DB || 'NexyloLocal',
  },
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
};



