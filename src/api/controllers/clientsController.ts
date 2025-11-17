import { Request, Response } from 'express';
import { z } from 'zod';
import { createClient, getClients, getClientById } from '../services/clientService';
import { logger } from '../../lib/logger';
import { AuthRequest } from '../middleware/auth';

const createClientSchema = z.object({
  name: z.string().min(1).max(255),
  contact_email: z.string().email().optional(),
  contact_phone: z.string().optional(),
  cities: z.array(z.string()).optional(),
  min_budget: z.number().int().positive().optional(),
  auto_assign_allowed: z.boolean().optional(),
});

export async function createClientHandler(req: AuthRequest, res: Response) {
  try {
    const validated = createClientSchema.parse(req.body);
    const result = await createClient(validated);
    return res.status(201).json({ success: true, data: result });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: err.errors });
    }
    logger.error({ err }, 'Error creating client');
    return res.status(500).json({ error: 'Failed to create client' });
  }
}

export async function listClients(req: Request, res: Response) {
  try {
    const filters = {
      page: req.query.page ? parseInt(req.query.page as string) : undefined,
      limit: req.query.limit ? parseInt(req.query.limit as string) : undefined,
      search: req.query.search as string | undefined,
    };

    const result = await getClients(filters);
    return res.json({ success: true, ...result });
  } catch (err) {
    logger.error({ err }, 'Error listing clients');
    return res.status(500).json({ error: 'Failed to list clients' });
  }
}

export async function getClient(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const client = await getClientById(id);

    if (!client) {
      return res.status(404).json({ error: 'Client not found' });
    }

    return res.json({ success: true, data: client });
  } catch (err) {
    logger.error({ err }, 'Error fetching client');
    return res.status(500).json({ error: 'Failed to fetch client' });
  }
}

