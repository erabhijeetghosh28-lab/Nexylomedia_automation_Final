import { Request, Response } from 'express';
import { getDbPool, sql } from '../../lib/db.mssql';
import { logger } from '../../lib/logger';

export async function getMetricsOverview(req: Request, res: Response) {
  try {
    const pool = await getDbPool();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Leads today
    const leadsTodayResult = await pool.request()
      .input('today', sql.DateTime2, today)
      .query(`
        SELECT COUNT(*) as count FROM lead WHERE created_at >= @today
      `);
    const leadsToday = leadsTodayResult.recordset[0].count;

    // Qualified today (score >= 75)
    const qualifiedTodayResult = await pool.request()
      .input('today', sql.DateTime2, today)
      .query(`
        SELECT COUNT(*) as count FROM lead 
        WHERE created_at >= @today AND score >= 75
      `);
    const qualifiedToday = qualifiedTodayResult.recordset[0].count;

    // Verified today
    const verifiedTodayResult = await pool.request()
      .input('today', sql.DateTime2, today)
      .query(`
        SELECT COUNT(*) as count FROM lead 
        WHERE created_at >= @today AND (phone_verified = 1 OR wa_verified = 1)
      `);
    const verifiedToday = verifiedTodayResult.recordset[0].count;

    // Published pages
    const publishedPagesResult = await pool.request()
      .query(`
        SELECT COUNT(*) as count FROM landing_page WHERE published = 1
      `);
    const publishedPages = publishedPagesResult.recordset[0].count;

    // Active campaigns
    const activeCampaignsResult = await pool.request()
      .query(`
        SELECT COUNT(*) as count FROM ads_campaign WHERE status = 'active'
      `);
    const activeCampaigns = activeCampaignsResult.recordset[0].count;

    return res.json({
      success: true,
      data: {
        leadsToday,
        qualifiedToday,
        verifiedToday,
        publishedPages,
        activeCampaigns,
      },
    });
  } catch (err) {
    logger.error({ err }, 'Error fetching metrics');
    return res.status(500).json({ error: 'Failed to fetch metrics' });
  }
}

