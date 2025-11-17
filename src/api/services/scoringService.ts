import { getDbPool, sql } from '../../lib/db.mssql';
import { logger } from '../../lib/logger';

const AUTO_ASSIGN_ENABLED = process.env.AUTO_ASSIGN_ENABLED === 'true';
const ASSIGN_SCORE_THRESHOLD = parseInt(process.env.ASSIGN_SCORE_THRESHOLD || '75');

interface ScoreBreakdown {
  budget_score: number;
  opportunity_score: number;
  phone_verified: number;
  wa_verified: number;
  city_match: number;
  requirement_quality: number;
  final_score: number;
  fit: 'High' | 'Medium' | 'Low';
}

export async function computeScore(leadId: string): Promise<ScoreBreakdown> {
  const pool = await getDbPool();
  
  const result = await pool.request()
    .input('id', sql.UniqueIdentifier, leadId)
    .query('SELECT * FROM lead WHERE id = @id');

  if (result.recordset.length === 0) {
    throw new Error(`Lead ${leadId} not found`);
  }

  const lead = result.recordset[0];

  // Weights from spec
  const budgetWeight = 0.35;
  const opportunityWeight = 0.30;
  const phoneVerifiedWeight = 0.10;
  const waVerifiedWeight = 0.10;
  const cityMatchWeight = 0.10;
  const requirementQualityWeight = 0.05;

  const budgetScore = lead.budget_score || 0;
  const opportunityScore = lead.opportunity_score || 0;
  const phoneVerified = lead.phone_verified ? 100 : 0;
  const waVerified = lead.wa_verified ? 100 : 0;
  const requirementQuality = lead.requirement_quality || 0;
  
  // City match: check if lead city matches any client city (simplified for now)
  const cityMatch = 50; // Placeholder - would check against client cities

  const finalScore = Math.round(
    budgetScore * budgetWeight +
    opportunityScore * opportunityWeight +
    phoneVerified * phoneVerifiedWeight +
    waVerified * waVerifiedWeight +
    cityMatch * cityMatchWeight +
    requirementQuality * requirementQualityWeight
  );

  let fit: 'High' | 'Medium' | 'Low';
  if (finalScore >= 80) {
    fit = 'High';
  } else if (finalScore >= 60) {
    fit = 'Medium';
  } else {
    fit = 'Low';
  }

  // Update lead
  await pool.request()
    .input('id', sql.UniqueIdentifier, leadId)
    .input('score', sql.Int, finalScore)
    .input('fit', sql.NVarChar, fit)
    .query(`
      UPDATE lead
      SET score = @score, fit = @fit, updated_at = SYSUTCDATETIME()
      WHERE id = @id
    `);

  // Auto-assign if enabled and threshold met
  if (AUTO_ASSIGN_ENABLED && finalScore >= ASSIGN_SCORE_THRESHOLD) {
    await attemptAutoAssign(leadId, pool);
  }

  return {
    budget_score: budgetScore,
    opportunity_score: opportunityScore,
    phone_verified: phoneVerified,
    wa_verified: waVerified,
    city_match: cityMatch,
    requirement_quality: requirementQuality,
    final_score: finalScore,
    fit,
  };
}

async function attemptAutoAssign(leadId: string, pool: any) {
  // Find eligible client with auto_assign_allowed
  const clients = await pool.request()
    .query(`
      SELECT TOP 1 id FROM client
      WHERE auto_assign_allowed = 1 AND is_active = 1
      ORDER BY NEWID()
    `);

  if (clients.recordset.length > 0) {
    const clientId = clients.recordset[0].id;
    await pool.request()
      .input('leadId', sql.UniqueIdentifier, leadId)
      .input('clientId', sql.UniqueIdentifier, clientId)
      .query(`
        UPDATE lead
        SET assigned_client_id = @clientId, stage = 'Assigned', updated_at = SYSUTCDATETIME()
        WHERE id = @leadId
      `);

    logger.info({ leadId, clientId }, 'Auto-assigned lead to client');
  }
}

export const scoringService = { computeScore };

