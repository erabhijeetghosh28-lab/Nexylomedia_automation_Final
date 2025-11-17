import { getDbPool, sql } from '../../lib/db.mssql';
import { logger } from '../../lib/logger';

export interface CreateClientInput {
  name: string;
  contact_email?: string;
  contact_phone?: string;
  cities?: string[];
  min_budget?: number;
  auto_assign_allowed?: boolean;
}

export async function createClient(input: CreateClientInput) {
  const pool = await getDbPool();
  
  const clientId = sql.UniqueIdentifier();
  await pool.request()
    .input('id', sql.UniqueIdentifier, clientId)
    .input('name', sql.NVarChar, input.name)
    .input('contactEmail', sql.NVarChar, input.contact_email || null)
    .input('contactPhone', sql.NVarChar, input.contact_phone || null)
    .input('cities', sql.NVarChar, input.cities ? JSON.stringify(input.cities) : null)
    .input('minBudget', sql.BigInt, input.min_budget || null)
    .input('autoAssignAllowed', sql.Bit, input.auto_assign_allowed || false)
    .query(`
      INSERT INTO client (id, name, contact_email, contact_phone, cities, min_budget, auto_assign_allowed)
      VALUES (@id, @name, @contactEmail, @contactPhone, @cities, @minBudget, @autoAssignAllowed)
    `);

  logger.info({ clientId: clientId.toString() }, 'Client created');
  return { id: clientId.toString() };
}

export async function getClients(filters?: { page?: number; limit?: number; search?: string }) {
  const pool = await getDbPool();
  const page = filters?.page || 1;
  const limit = filters?.limit || 25;
  const offset = (page - 1) * limit;

  let whereClause = '';
  const request = pool.request();

  if (filters?.search) {
    whereClause = 'WHERE name LIKE @search';
    request.input('search', sql.NVarChar, `%${filters.search}%`);
  }

  // Get total
  const countResult = await request.query(`
    SELECT COUNT(*) as total FROM client ${whereClause}
  `);
  const total = countResult.recordset[0].total;

  // Get paginated results
  request.input('offset', sql.Int, offset);
  request.input('limit', sql.Int, limit);

  const results = await request.query(`
    SELECT * FROM client
    ${whereClause}
    ORDER BY created_at DESC
    OFFSET @offset ROWS
    FETCH NEXT @limit ROWS ONLY
  `);

  return {
    data: results.recordset.map((row: any) => ({
      ...row,
      cities: row.cities ? JSON.parse(row.cities) : [],
    })),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getClientById(clientId: string) {
  const pool = await getDbPool();
  
  const result = await pool.request()
    .input('id', sql.UniqueIdentifier, clientId)
    .query('SELECT * FROM client WHERE id = @id');

  if (result.recordset.length === 0) {
    return null;
  }

  const client = result.recordset[0];
  return {
    ...client,
    cities: client.cities ? JSON.parse(client.cities) : [],
  };
}

