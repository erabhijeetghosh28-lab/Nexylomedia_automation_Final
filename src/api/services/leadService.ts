import { getDbPool, sql } from '../../lib/db.mssql';
import { logger } from '../../lib/logger';
import { createQueue } from '../../lib/queue';

const DE_DUP_WINDOW_DAYS = parseInt(process.env.DE_DUP_WINDOW_DAYS || '30');

export interface CreateLeadInput {
  landing_page_id?: string;
  name: string;
  phone: string;
  email?: string;
  city?: string;
  property_type?: string;
  budget?: number;
  requirement?: string;
  source?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
}

export async function createOrDedupLead(input: CreateLeadInput) {
  const pool = await getDbPool();
  const requestId = (global as any).requestId || 'unknown';

  try {
    // Check for duplicate within window
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - DE_DUP_WINDOW_DAYS);

    const duplicateCheck = await pool.request()
      .input('phone', sql.NVarChar, input.phone)
      .input('cutoffDate', sql.DateTime2, cutoffDate)
      .query(`
        SELECT TOP 1 id, created_at
        FROM lead
        WHERE phone = @phone AND created_at >= @cutoffDate
        ORDER BY created_at DESC
      `);

    if (duplicateCheck.recordset.length > 0) {
      const existing = duplicateCheck.recordset[0];
      logger.info({ leadId: existing.id, phone: input.phone }, 'Duplicate lead found');
      
      // Log duplicate activity
      await pool.request()
        .input('leadId', sql.UniqueIdentifier, existing.id)
        .input('action', sql.NVarChar, 'duplicate_submission')
        .input('details', sql.NVarChar, JSON.stringify({ attempted: input }))
        .query(`
          INSERT INTO lead_activity (lead_id, action, details)
          VALUES (@leadId, @action, @details)
        `);

      return { id: existing.id, isDuplicate: true };
    }

    // Create new lead
    const leadId = sql.UniqueIdentifier();
    await pool.request()
      .input('id', sql.UniqueIdentifier, leadId)
      .input('landingPageId', sql.UniqueIdentifier, input.landing_page_id || null)
      .input('name', sql.NVarChar, input.name)
      .input('phone', sql.NVarChar, input.phone)
      .input('email', sql.NVarChar, input.email || null)
      .input('city', sql.NVarChar, input.city || null)
      .input('propertyType', sql.NVarChar, input.property_type || null)
      .input('budget', sql.BigInt, input.budget || null)
      .input('requirement', sql.NVarChar, input.requirement || null)
      .input('source', sql.NVarChar, input.source || 'landing_page')
      .query(`
        INSERT INTO lead (
          id, landing_page_id, name, phone, email, city, property_type, budget, requirement, source, stage
        )
        VALUES (
          @id, @landingPageId, @name, @phone, @email, @city, @propertyType, @budget, @requirement, @source, 'Discovery'
        )
      `);

    // Log submission activity
    await pool.request()
      .input('leadId', sql.UniqueIdentifier, leadId)
      .input('action', sql.NVarChar, 'submitted')
      .input('details', sql.NVarChar, JSON.stringify({ source: input.source, utm: { source: input.utm_source, medium: input.utm_medium, campaign: input.utm_campaign } }))
      .query(`
        INSERT INTO lead_activity (lead_id, action, details)
        VALUES (@leadId, @action, @details)
      `);

    logger.info({ leadId: leadId.toString(), phone: input.phone }, 'Lead created');

    // Enqueue AI enrichment job
    const { queue } = createQueue('lead-ai-enrich');
    await queue.add('enrich', { leadId: leadId.toString() }, { jobId: `enrich-${leadId}` });

    return { id: leadId.toString(), isDuplicate: false };
  } catch (err) {
    logger.error({ err, input }, 'Error creating lead');
    throw err;
  }
}

export async function getLeadById(leadId: string) {
  const pool = await getDbPool();
  
  const result = await pool.request()
    .input('id', sql.UniqueIdentifier, leadId)
    .query(`
      SELECT * FROM lead WHERE id = @id
    `);

  if (result.recordset.length === 0) {
    return null;
  }

  const lead = result.recordset[0];

  // Get activities
  const activities = await pool.request()
    .input('leadId', sql.UniqueIdentifier, leadId)
    .query(`
      SELECT * FROM lead_activity
      WHERE lead_id = @leadId
      ORDER BY created_at DESC
    `);

  return {
    ...lead,
    activity: activities.recordset,
  };
}

export async function getLeads(filters: {
  page?: number;
  limit?: number;
  city?: string;
  stage?: string;
  scoreMin?: number;
  phoneVerified?: boolean;
  waVerified?: boolean;
  search?: string;
}) {
  const pool = await getDbPool();
  const page = filters.page || 1;
  const limit = filters.limit || 25;
  const offset = (page - 1) * limit;

  let whereConditions: string[] = [];
  const request = pool.request();

  if (filters.city) {
    whereConditions.push('city = @city');
    request.input('city', sql.NVarChar, filters.city);
  }

  if (filters.stage) {
    whereConditions.push('stage = @stage');
    request.input('stage', sql.NVarChar, filters.stage);
  }

  if (filters.scoreMin !== undefined) {
    whereConditions.push('score >= @scoreMin');
    request.input('scoreMin', sql.Int, filters.scoreMin);
  }

  if (filters.phoneVerified !== undefined) {
    whereConditions.push('phone_verified = @phoneVerified');
    request.input('phoneVerified', sql.Bit, filters.phoneVerified);
  }

  if (filters.waVerified !== undefined) {
    whereConditions.push('wa_verified = @waVerified');
    request.input('waVerified', sql.Bit, filters.waVerified);
  }

  if (filters.search) {
    whereConditions.push('(name LIKE @search OR phone LIKE @search)');
    request.input('search', sql.NVarChar, `%${filters.search}%`);
  }

  const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

  // Get total count
  const countResult = await request.query(`
    SELECT COUNT(*) as total FROM lead ${whereClause}
  `);
  const total = countResult.recordset[0].total;

  // Get paginated results
  request.input('offset', sql.Int, offset);
  request.input('limit', sql.Int, limit);

  const results = await request.query(`
    SELECT * FROM lead
    ${whereClause}
    ORDER BY created_at DESC
    OFFSET @offset ROWS
    FETCH NEXT @limit ROWS ONLY
  `);

  return {
    data: results.recordset,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

