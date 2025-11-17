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
import webhooksRoutes from './api/routes/webhooks';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true })); // For webhook form data
app.use(requestIdMiddleware);

app.use('/api/auth', authRoutes);
app.use('/api/leads', leadsRoutes);
app.use('/api/metrics', metricsRoutes);
app.use('/api/clients', clientsRoutes);
app.use('/api/landing-pages', landingPagesRoutes);
app.use('/api/leads', verifyRoutes);
app.use('/api/webhooks', webhooksRoutes);

// Public landing page serving
app.get('/landing/:slug', async (req, res) => {
  try {
    const { slug } = req.params;
    const fs = await import('fs');
    const path = await import('path');
    
    const storagePath = process.env.STORAGE_LOCAL_PATH || './storage';
    const filePath = path.join(storagePath, 'landing', `${slug}.html`);
    
    if (fs.existsSync(filePath)) {
      const html = fs.readFileSync(filePath, 'utf8');
      res.setHeader('Content-Type', 'text/html');
      return res.send(html);
    }
    
    return res.status(404).send('Landing page not found');
  } catch (err) {
    logger.error({ err }, 'Error serving landing page');
    return res.status(500).send('Error loading page');
  }
});

// Thank you page
app.get('/thank-you', (req, res) => {
  const leadId = req.query.lead_id as string;
  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Thank You - Nexylo</title>
      <script src="https://cdn.tailwindcss.com"></script>
    </head>
    <body class="bg-gray-50 flex items-center justify-center min-h-screen">
      <div class="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
        <div class="mb-4">
          <svg class="mx-auto h-16 w-16 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
        </div>
        <h1 class="text-2xl font-bold text-gray-900 mb-2">Thank You!</h1>
        <p class="text-gray-600 mb-4">We've received your request. Our team will reach out to you shortly.</p>
        ${leadId ? `<p class="text-xs text-gray-500">Reference ID: ${leadId.substring(0, 8)}...</p>` : ''}
      </div>
    </body>
    </html>
  `;
  res.setHeader('Content-Type', 'text/html');
  res.send(html);
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    env: config.env,
  });
});

app.listen(config.port, () => {
  logger.info({ port: config.port }, 'Nexylo API server listening');
});
