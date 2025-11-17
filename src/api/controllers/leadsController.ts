import { Request, Response } from 'express';
import { z } from 'zod';
import { createOrDedupLead, getLeadById, getLeads } from '../services/leadService';
import { logger } from '../../lib/logger';
import { AuthRequest } from '../middleware/auth';
import { getDbPool, sql } from '../../lib/db.mssql';

const leadSubmitSchema = z.object({
  landing_page_id: z.string().uuid().optional(),
  name: z.string().min(2).max(120),
  phone: z.string().regex(/^\d{10,15}$/),
  email: z.string().email().optional().or(z.literal('')),
  city: z.string().optional(),
  property_type: z.string().optional(),
  budget: z.number().int().positive().optional(),
  requirement: z.string().max(1000).optional(),
  source: z.string().optional(),
  utm_source: z.string().optional(),
  utm_medium: z.string().optional(),
  utm_campaign: z.string().optional(),
});

export async function submitLead(req: Request, res: Response) {
  try {
    const validated = leadSubmitSchema.parse(req.body);
    
    const result = await createOrDedupLead({
      ...validated,
      email: validated.email || undefined,
    });

    if (result.isDuplicate) {
      return res.status(200).json({
        success: true,
        data: { id: result.id },
        duplicate: true,
        message: 'We already have your request — our team will reach out',
      });
    }

    return res.status(201).json({
      success: true,
      data: { id: result.id },
      duplicate: false,
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: err.errors });
    }
    logger.error({ err }, 'Error submitting lead');
    return res.status(500).json({ error: 'Failed to submit lead' });
  }
}

export async function getLead(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const lead = await getLeadById(id);

    if (!lead) {
      return res.status(404).json({ error: 'Lead not found' });
    }

    return res.json({ success: true, data: lead });
  } catch (err) {
    logger.error({ err }, 'Error fetching lead');
    return res.status(500).json({ error: 'Failed to fetch lead' });
  }
}

export async function listLeads(req: Request, res: Response) {
  try {
    const filters = {
      page: req.query.page ? parseInt(req.query.page as string) : undefined,
      limit: req.query.limit ? parseInt(req.query.limit as string) : undefined,
      city: req.query.city as string | undefined,
      stage: req.query.stage as string | undefined,
      scoreMin: req.query.scoreMin ? parseInt(req.query.scoreMin as string) : undefined,
      phoneVerified: req.query.phoneVerified === 'true' ? true : req.query.phoneVerified === 'false' ? false : undefined,
      waVerified: req.query.waVerified === 'true' ? true : req.query.waVerified === 'false' ? false : undefined,
      search: req.query.search as string | undefined,
    };

    const result = await getLeads(filters);
    return res.json({ success: true, ...result });
  } catch (err) {
    logger.error({ err }, 'Error listing leads');
    return res.status(500).json({ error: 'Failed to list leads' });
  }
}

export async function assignLead(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const { client_id } = req.body as { client_id?: string };

    if (!client_id) {
      return res.status(400).json({ error: 'client_id is required' });
    }

    const pool = await getDbPool();

    await pool.request()
      .input('leadId', sql.UniqueIdentifier, id)
      .input('clientId', sql.UniqueIdentifier, client_id)
      .query(`
        UPDATE lead
        SET assigned_client_id = @clientId, stage = 'Assigned', updated_at = SYSUTCDATETIME()
        WHERE id = @leadId
      `);

    // Log activity
    await pool.request()
      .input('leadId', sql.UniqueIdentifier, id)
      .input('action', sql.NVarChar, 'assigned')
      .input('details', sql.NVarChar, JSON.stringify({ client_id: client_id, assigned_by: req.user?.id }))
      .query(`
        INSERT INTO lead_activity (lead_id, action, details)
        VALUES (@leadId, @action, @details)
      `);

    return res.json({ success: true, message: 'Lead assigned' });
  } catch (err) {
    logger.error({ err }, 'Error assigning lead');
    return res.status(500).json({ error: 'Failed to assign lead' });
  }
}

export async function updateLeadNotes(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const { notes } = req.body as { notes?: string };

    const pool = await getDbPool();

    await pool.request()
      .input('leadId', sql.UniqueIdentifier, id)
      .input('notes', sql.NVarChar, notes || null)
      .query(`
        UPDATE lead
        SET internal_notes = @notes, updated_at = SYSUTCDATETIME()
        WHERE id = @leadId
      `);

    return res.json({ success: true, message: 'Notes updated' });
  } catch (err) {
    logger.error({ err }, 'Error updating notes');
    return res.status(500).json({ error: 'Failed to update notes' });
  }
}
