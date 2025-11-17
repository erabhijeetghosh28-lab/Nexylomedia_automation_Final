import { Request, Response } from 'express';
import { z } from 'zod';
import { createLandingPage, getLandingPages, getLandingPageById, updateLandingPage } from '../services/landingPageService';
import { renderLandingPageToHtml } from '../services/seoService';
import { createQueue } from '../../lib/queue';
import { logger } from '../../lib/logger';
import { AuthRequest } from '../middleware/auth';

const createPageSchema = z.object({
  title: z.string().min(1).max(255),
  seo_slug: z.string().regex(/^[a-z0-9\-]+$/),
  city: z.string().optional(),
  template: z.any().optional(),
  min_budget: z.number().int().positive().optional(),
  enforce_min_budget: z.boolean().optional(),
});

export async function createLandingPageHandler(req: AuthRequest, res: Response) {
  try {
    const validated = createPageSchema.parse(req.body);
    const result = await createLandingPage(validated);
    return res.status(201).json({ success: true, data: result });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: err.errors });
    }
    if (err instanceof Error && err.message.includes('already exists')) {
      return res.status(409).json({ error: err.message });
    }
    logger.error({ err }, 'Error creating landing page');
    return res.status(500).json({ error: 'Failed to create landing page' });
  }
}

export async function listLandingPages(req: Request, res: Response) {
  try {
    const filters = {
      page: req.query.page ? parseInt(req.query.page as string) : undefined,
      limit: req.query.limit ? parseInt(req.query.limit as string) : undefined,
      city: req.query.city as string | undefined,
      published: req.query.published === 'true' ? true : req.query.published === 'false' ? false : undefined,
    };

    const result = await getLandingPages(filters);
    return res.json({ success: true, ...result });
  } catch (err) {
    logger.error({ err }, 'Error listing landing pages');
    return res.status(500).json({ error: 'Failed to list landing pages' });
  }
}

export async function getLandingPage(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const page = await getLandingPageById(id);

    if (!page) {
      return res.status(404).json({ error: 'Landing page not found' });
    }

    return res.json({ success: true, data: page });
  } catch (err) {
    logger.error({ err }, 'Error fetching landing page');
    return res.status(500).json({ error: 'Failed to fetch landing page' });
  }
}

export async function updateLandingPageHandler(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const updates = req.body;
    await updateLandingPage(id, updates);
    return res.json({ success: true, message: 'Landing page updated' });
  } catch (err) {
    logger.error({ err }, 'Error updating landing page');
    return res.status(500).json({ error: 'Failed to update landing page' });
  }
}

export async function previewLandingPage(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const html = await renderLandingPageToHtml(id);
    res.setHeader('Content-Type', 'text/html');
    return res.send(html);
  } catch (err) {
    logger.error({ err }, 'Error previewing landing page');
    return res.status(500).json({ error: 'Failed to preview landing page' });
  }
}

export async function publishLandingPage(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    
    // Enqueue publish job
    const { queue } = createQueue('seo-page-publish');
    await queue.add('publish', { landingPageId: id }, { jobId: `publish-${id}` });

    logger.info({ landingPageId: id }, 'Publish job enqueued');
    return res.json({ success: true, message: 'Publish job enqueued' });
  } catch (err) {
    logger.error({ err }, 'Error enqueueing publish job');
    return res.status(500).json({ error: 'Failed to enqueue publish job' });
  }
}
