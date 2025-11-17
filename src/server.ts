import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { requestIdMiddleware } from './lib/requestId';
import { logger } from './lib/logger';
import { config } from './config/config';
import authRoutes from './api/routes/auth';
import leadsRoutes from './api/routes/leads';
import metricsRoutes from './api/routes/metrics';
import clientsRoutes from './api/routes/clients';
import landingPagesRoutes from './api/routes/landingPages';
import verifyRoutes from './api/routes/verify';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(requestIdMiddleware);

app.use('/api/auth', authRoutes);
app.use('/api/leads', leadsRoutes);
app.use('/api/metrics', metricsRoutes);
app.use('/api/clients', clientsRoutes);
app.use('/api/landing-pages', landingPagesRoutes);
app.use('/api/leads', verifyRoutes);

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    env: config.env,
  });
});

app.listen(config.port, () => {
  logger.info({ port: config.port }, 'Nexylo API server listening');
});



