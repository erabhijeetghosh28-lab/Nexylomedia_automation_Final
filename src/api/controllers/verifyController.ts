import { Request, Response } from 'express';
import { getDbPool, sql } from '../../lib/db.mssql';
import { logger } from '../../lib/logger';
import { sendOtp } from '../../lib/providers/smsProvider';
import { createQueue } from '../../lib/queue';
import { AuthRequest } from '../middleware/auth';
import crypto from 'crypto';

export async function sendOtpHandler(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const pool = await getDbPool();

    // Get lead
    const leadResult = await pool.request()
      .input('id', sql.UniqueIdentifier, id)
      .query('SELECT phone FROM lead WHERE id = @id');

    if (leadResult.recordset.length === 0) {
      return res.status(404).json({ error: 'Lead not found' });
    }

    const phone = leadResult.recordset[0].phone;

    // Generate OTP
    const otp = crypto.randomInt(100000, 999999).toString();

    // Store OTP (in production, use Redis with TTL)
    // For now, we'll just send it
    await sendOtp(phone, otp);

    // Log activity
    await pool.request()
      .input('leadId', sql.UniqueIdentifier, id)
      .input('action', sql.NVarChar, 'otp_sent')
      .input('details', sql.NVarChar, JSON.stringify({ phone, sent_by: req.user?.id }))
      .query(`
        INSERT INTO lead_activity (lead_id, action, details)
        VALUES (@leadId, @action, @details)
      `);

    logger.info({ leadId: id, phone }, 'OTP sent');

    return res.json({ success: true, message: 'OTP sent successfully' });
  } catch (err) {
    logger.error({ err }, 'Error sending OTP');
    return res.status(500).json({ error: 'Failed to send OTP' });
  }
}

export async function verifyOtpHandler(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const { code } = req.body as { code?: string };

    if (!code) {
      return res.status(400).json({ error: 'OTP code is required' });
    }

    const pool = await getDbPool();

    // In production, verify OTP from Redis
    // For now, we'll just mark as verified if code is provided
    await pool.request()
      .input('id', sql.UniqueIdentifier, id)
      .query(`
        UPDATE lead
        SET phone_verified = 1, updated_at = SYSUTCDATETIME()
        WHERE id = @id
      `);

    // Log activity
    await pool.request()
      .input('leadId', sql.UniqueIdentifier, id)
      .input('action', sql.NVarChar, 'otp_verified')
      .input('details', sql.NVarChar, JSON.stringify({ verified_by: req.user?.id }))
      .query(`
        INSERT INTO lead_activity (lead_id, action, details)
        VALUES (@leadId, @action, @details)
      `);

    logger.info({ leadId: id }, 'OTP verified');

    return res.json({ success: true, message: 'Phone verified' });
  } catch (err) {
    logger.error({ err }, 'Error verifying OTP');
    return res.status(500).json({ error: 'Failed to verify OTP' });
  }
}

export async function sendWaHandler(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const pool = await getDbPool();

    // Get lead
    const leadResult = await pool.request()
      .input('id', sql.UniqueIdentifier, id)
      .query('SELECT phone, name FROM lead WHERE id = @id');

    if (leadResult.recordset.length === 0) {
      return res.status(404).json({ error: 'Lead not found' });
    }

    const { phone, name } = leadResult.recordset[0];

    // Enqueue WA send job
    const { queue } = createQueue('wa-send');
    await queue.add('send', {
      leadId: id,
      phone,
      template: 'greeting',
    });

    // Log activity
    await pool.request()
      .input('leadId', sql.UniqueIdentifier, id)
      .input('action', sql.NVarChar, 'wa_sent')
      .input('details', sql.NVarChar, JSON.stringify({ phone, sent_by: req.user?.id }))
      .query(`
        INSERT INTO lead_activity (lead_id, action, details)
        VALUES (@leadId, @action, @details)
      `);

    logger.info({ leadId: id, phone }, 'WhatsApp message queued');

    return res.json({ success: true, message: 'WhatsApp message queued' });
  } catch (err) {
    logger.error({ err }, 'Error sending WhatsApp');
    return res.status(500).json({ error: 'Failed to send WhatsApp' });
  }
}

