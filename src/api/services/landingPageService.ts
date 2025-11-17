import { getDbPool, sql } from '../../lib/db.mssql';
import { logger } from '../../lib/logger';

export interface CreateLandingPageInput {
  title: string;
  seo_slug: string;
  city?: string;
  template?: any;
  min_budget?: number;
  enforce_min_budget?: boolean;
}

export async function createLandingPage(input: CreateLandingPageInput) {
  const pool = await getDbPool();
  
  // Check slug uniqueness
  const existing = await pool.request()
    .input('slug', sql.NVarChar, input.seo_slug)
    .query('SELECT id FROM landing_page WHERE seo_slug = @slug');

  if (existing.recordset.length > 0) {
    throw new Error('SEO slug already exists');
  }

  const pageId = sql.UniqueIdentifier();
  await pool.request()
    .input('id', sql.UniqueIdentifier, pageId)
    .input('title', sql.NVarChar, input.title)
    .input('seoSlug', sql.NVarChar, input.seo_slug)
    .input('city', sql.NVarChar, input.city || null)
    .input('template', sql.NVarChar, input.template ? JSON.stringify(input.template) : null)
    .input('minBudget', sql.BigInt, input.min_budget || null)
    .input('enforceMinBudget', sql.Bit, input.enforce_min_budget || false)
    .query(`
      INSERT INTO landing_page (id, title, seo_slug, city, template, min_budget, enforce_min_budget)
      VALUES (@id, @title, @seoSlug, @city, @template, @minBudget, @enforceMinBudget)
    `);

  logger.info({ pageId: pageId.toString() }, 'Landing page created');
  return { id: pageId.toString() };
}

export async function getLandingPages(filters?: { page?: number; limit?: number; city?: string; published?: boolean }) {
  const pool = await getDbPool();
  const page = filters?.page || 1;
  const limit = filters?.limit || 25;
  const offset = (page - 1) * limit;

  let whereConditions: string[] = [];
  const request = pool.request();

  if (filters?.city) {
    whereConditions.push('city = @city');
    request.input('city', sql.NVarChar, filters.city);
  }

  if (filters?.published !== undefined) {
    whereConditions.push('published = @published');
    request.input('published', sql.Bit, filters.published);
  }

  const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

  // Get total
  const countResult = await request.query(`
    SELECT COUNT(*) as total FROM landing_page ${whereClause}
  `);
  const total = countResult.recordset[0].total;

  // Get paginated results
  request.input('offset', sql.Int, offset);
  request.input('limit', sql.Int, limit);

  const results = await request.query(`
    SELECT * FROM landing_page
    ${whereClause}
    ORDER BY created_at DESC
    OFFSET @offset ROWS
    FETCH NEXT @limit ROWS ONLY
  `);

  return {
    data: results.recordset.map((row: any) => ({
      ...row,
      template: row.template ? JSON.parse(row.template) : null,
    })),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getLandingPageById(pageId: string) {
  const pool = await getDbPool();
  
  const result = await pool.request()
    .input('id', sql.UniqueIdentifier, pageId)
    .query('SELECT * FROM landing_page WHERE id = @id');

  if (result.recordset.length === 0) {
    return null;
  }

  const page = result.recordset[0];
  return {
    ...page,
    template: page.template ? JSON.parse(page.template) : null,
  };
}

export async function updateLandingPage(pageId: string, updates: Partial<CreateLandingPageInput>) {
  const pool = await getDbPool();
  
  const setClauses: string[] = [];
  const request = pool.request();
  request.input('id', sql.UniqueIdentifier, pageId);

  if (updates.title !== undefined) {
    setClauses.push('title = @title');
    request.input('title', sql.NVarChar, updates.title);
  }

  if (updates.city !== undefined) {
    setClauses.push('city = @city');
    request.input('city', sql.NVarChar, updates.city || null);
  }

  if (updates.template !== undefined) {
    setClauses.push('template = @template');
    request.input('template', sql.NVarChar, updates.template ? JSON.stringify(updates.template) : null);
  }

  if (updates.min_budget !== undefined) {
    setClauses.push('min_budget = @minBudget');
    request.input('minBudget', sql.BigInt, updates.min_budget || null);
  }

  if (updates.enforce_min_budget !== undefined) {
    setClauses.push('enforce_min_budget = @enforceMinBudget');
    request.input('enforceMinBudget', sql.Bit, updates.enforce_min_budget);
  }

  if (setClauses.length === 0) {
    return;
  }

  setClauses.push('updated_at = SYSUTCDATETIME()');

  await request.query(`
    UPDATE landing_page
    SET ${setClauses.join(', ')}
    WHERE id = @id
  `);

  logger.info({ pageId }, 'Landing page updated');
}

