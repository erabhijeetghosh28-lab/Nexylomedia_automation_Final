const sql = require('mssql');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');
require('dotenv').config();

const config = {
  user: process.env.MSSQL_USER || 'nexylo',
  password: process.env.MSSQL_PASSWORD || 'Nexylomedia@25',
  server: process.env.MSSQL_HOST || 'localhost',
  port: parseInt(process.env.MSSQL_PORT || '1433'),
  database: process.env.MSSQL_DB || 'Nexyloautomation',
  options: {
    trustServerCertificate: true,
    encrypt: false,
  },
};

async function seed() {
  try {
    console.log('Connecting to MSSQL...');
    const pool = await sql.connect(config);
    console.log('Connected successfully');

    const adminEmail = process.env.ADMIN_EMAIL || 'owner@nexylomedia.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Test@123';
    const passwordHash = await bcrypt.hash(adminPassword, 10);

    // Seed admin user
    console.log('\nSeeding admin user...');
    const adminCheck = await pool.request()
      .input('email', sql.NVarChar, adminEmail)
      .query('SELECT id FROM [user] WHERE email = @email');

    if (adminCheck.recordset.length === 0) {
      await pool.request()
        .input('email', sql.NVarChar, adminEmail)
        .input('passwordHash', sql.NVarChar, passwordHash)
        .input('name', sql.NVarChar, 'Admin User')
        .query(`
          INSERT INTO [user] (email, password_hash, role, name, is_active)
          VALUES (@email, @passwordHash, 'admin', @name, 1)
        `);
      console.log('✓ Admin user created');
    } else {
      console.log('✓ Admin user already exists');
    }

    // Seed clients
    console.log('\nSeeding clients...');
    const seedClientsSql = fs.readFileSync(path.join(__dirname, '../src/seed/seed_clients.sql'), 'utf8');
    const batches = seedClientsSql.split(/\bGO\b/gi).filter(b => b.trim());
    for (const batch of batches) {
      if (batch.trim()) {
        await pool.request().query(batch);
      }
    }
    console.log('✓ Clients seeded');

    console.log('\n✓ Seeding completed successfully');
    await pool.close();
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
}

seed();

