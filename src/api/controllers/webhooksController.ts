import { Request, Response } from 'express';
import { logger } from '../../lib/logger';
import { createOrDedupLead } from '../services/leadService';
import crypto from 'crypto';

// Verify Twilio webhook signature
function verifyTwilioSignature(req: Request, authToken: string): boolean {
  const signature = req.headers['x-twilio-signature'] as string;
  if (!signature) return false;

  const url = `${req.protocol}://${req.get('host')}${req.originalUrl}`;
  const params = req.body;
  
  // Create signature string
  const data = Object.keys(params)
    .sort()
    .reduce((acc, key) => acc + key + params[key], url);

  const computed = crypto
    .createHmac('sha1', authToken)
    .update(Buffer.from(data, 'utf-8'))
    .digest('base64');

  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(computed)
  );
}

export async function handleWhatsAppWebhook(req: Request, res: Response) {
  try {
    const authToken = process.env.TWILIO_AUTH_TOKEN || '';
    
    // Verify signature if using real Twilio
    if (process.env.FEATURE_USE_REAL_WA === 'true' && authToken) {
      if (!verifyTwilioSignature(req, authToken)) {
        logger.warn('Invalid Twilio signature');
        return res.status(403).json({ error: 'Invalid signature' });
      }
    }

    const { From, Body, MessageSid } = req.body;
    const phone = From?.replace('whatsapp:', '') || '';

    logger.info({ phone, body: Body, messageSid: MessageSid }, 'WhatsApp webhook received');

    // Find lead by phone and update wa_verified
    const pool = await (await import('../../lib/db.mssql')).getDbPool();
    const sql = (await import('../../lib/db.mssql')).sql;

    const leadResult = await pool.request()
      .input('phone', sql.NVarChar, phone)
      .query('SELECT TOP 1 id FROM lead WHERE phone = @phone ORDER BY created_at DESC');

    if (leadResult.recordset.length > 0) {
      const leadId = leadResult.recordset[0].id;
      
      await pool.request()
        .input('id', sql.UniqueIdentifier, leadId)
        .query(`
          UPDATE lead
          SET wa_verified = 1, updated_at = SYSUTCDATETIME()
          WHERE id = @id
        `);

      // Log activity
      await pool.request()
        .input('leadId', sql.UniqueIdentifier, leadId)
        .input('action', sql.NVarChar, 'wa_reply')
        .input('details', sql.NVarChar, JSON.stringify({ message: Body, messageSid: MessageSid }))
        .query(`
          INSERT INTO lead_activity (lead_id, action, details)
          VALUES (@leadId, @action, @details)
        `);
    }

    // Return TwiML response
    return res.type('text/xml').send('<?xml version="1.0" encoding="UTF-8"?><Response></Response>');
  } catch (err) {
    logger.error({ err }, 'Error handling WhatsApp webhook');
    return res.status(500).json({ error: 'Webhook processing failed' });
  }
}

export async function handleVoiceWebhook(req: Request, res: Response) {
  try {
    const { CallSid, RecordingUrl, CallStatus } = req.body;
    
    logger.info({ callSid: CallSid, recordingUrl: RecordingUrl, status: CallStatus }, 'Voice webhook received');

    // Store recording URL if available
    if (RecordingUrl) {
      // In production, download and store the recording
      // For now, just log it
      logger.info({ recordingUrl: RecordingUrl }, 'Call recording available');
    }

    return res.type('text/xml').send('<?xml version="1.0" encoding="UTF-8"?><Response></Response>');
  } catch (err) {
    logger.error({ err }, 'Error handling voice webhook');
    return res.status(500).json({ error: 'Webhook processing failed' });
  }
}

export async function handleAdsWebhook(req: Request, res: Response) {
  try {
    const payload = req.body;
    
    logger.info({ payload }, 'Ads webhook received');

    // Map ad provider payload to lead format
    // This is a placeholder - actual implementation depends on provider
    const leadData = {
      name: payload.name || payload.full_name || '',
      phone: payload.phone || payload.phone_number || '',
      email: payload.email || '',
      city: payload.city || '',
      property_type: payload.property_type || '',
      budget: payload.budget ? parseInt(payload.budget) : undefined,
      requirement: payload.requirement || payload.message || '',
      source: 'ads',
      utm_source: payload.utm_source || 'ads',
      utm_medium: payload.utm_medium || payload.platform || '',
      utm_campaign: payload.utm_campaign || payload.campaign_id || '',
    };

    if (leadData.name && leadData.phone) {
      await createOrDedupLead(leadData);
      logger.info({ leadData }, 'Lead created from ads webhook');
    }

    return res.json({ success: true });
  } catch (err) {
    logger.error({ err }, 'Error handling ads webhook');
    return res.status(500).json({ error: 'Webhook processing failed' });
  }
}

