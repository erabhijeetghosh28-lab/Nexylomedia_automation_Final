import { createWorker } from '../lib/queue';
import { generateEnrichment } from '../lib/providers/aiProvider';
import { getDbPool, sql } from '../lib/db.mssql';
import { logger } from '../lib/logger';
import { scoringService } from '../api/services/scoringService';

interface EnrichJobData {
  leadId: string;
}

export function startLeadAiEnrichWorker() {
  const worker = createWorker<EnrichJobData>('lead-ai-enrich', async (job) => {
    const { leadId } = job.data;
    logger.info({ leadId, jobId: job.id }, 'Processing AI enrichment');

    try {
      const pool = await getDbPool();
      
      // Get lead data
      const leadResult = await pool.request()
        .input('id', sql.UniqueIdentifier, leadId)
        .query('SELECT * FROM lead WHERE id = @id');

      if (leadResult.recordset.length === 0) {
        throw new Error(`Lead ${leadId} not found`);
      }

      const lead = leadResult.recordset[0];

      // Check if already enriched
      if (lead.ai_summary) {
        logger.info({ leadId }, 'Lead already enriched, skipping');
        return { enriched: false, reason: 'already_enriched' };
      }

      // Generate enrichment
      const enrichment = await generateEnrichment({
        name: lead.name,
        city: lead.city,
        property_type: lead.property_type,
        budget: lead.budget,
        requirement: lead.requirement,
      });

      // Update lead with AI data
      await pool.request()
        .input('id', sql.UniqueIdentifier, leadId)
        .input('aiSummary', sql.NVarChar, enrichment.ai_summary)
        .input('aiPainPoints', sql.NVarChar, JSON.stringify(enrichment.ai_pain_points))
        .input('aiRecommendations', sql.NVarChar, JSON.stringify(enrichment.ai_recommendations))
        .input('opportunityScore', sql.Int, enrichment.opportunity_score)
        .input('budgetScore', sql.Int, enrichment.budget_score)
        .input('digitalMaturityScore', sql.Int, enrichment.digital_maturity_score)
        .input('requirementQuality', sql.Int, enrichment.requirement_quality)
        .query(`
          UPDATE lead
          SET 
            ai_summary = @aiSummary,
            ai_pain_points = @aiPainPoints,
            ai_recommendations = @aiRecommendations,
            opportunity_score = @opportunityScore,
            budget_score = @budgetScore,
            digital_maturity_score = @digitalMaturityScore,
            requirement_quality = @requirementQuality,
            updated_at = SYSUTCDATETIME()
          WHERE id = @id
        `);

      // Log activity
      await pool.request()
        .input('leadId', sql.UniqueIdentifier, leadId)
        .input('action', sql.NVarChar, 'enriched')
        .input('details', sql.NVarChar, JSON.stringify({ enrichment }))
        .query(`
          INSERT INTO lead_activity (lead_id, action, details)
          VALUES (@leadId, @action, @details)
        `);

      // Enqueue scoring job
      const { createQueue } = await import('../lib/queue');
      const { queue } = createQueue('lead-score');
      await queue.add('score', { leadId }, { jobId: `score-${leadId}` });

      logger.info({ leadId }, 'AI enrichment completed');
      return { enriched: true };
    } catch (err) {
      logger.error({ err, leadId }, 'AI enrichment failed');
      throw err;
    }
  });

  logger.info('Lead AI Enrich Worker started');
  return worker;
}

