const sql = require('mssql');
const fs = require('fs');
const path = require('path');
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

async function runMigrations() {
  try {
    console.log('Connecting to MSSQL...');
    
    // First connect without database to create it if needed
    const masterConfig = { ...config, database: 'master' };
    const masterPool = await sql.connect(masterConfig);
    
    // Create database if it doesn't exist
    const dbName = config.database;
    await masterPool.request().query(`
      IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = '${dbName}')
      BEGIN
        CREATE DATABASE [${dbName}]
      END
    `);
    await masterPool.close();
    
    // Now connect to the target database
    const pool = await sql.connect(config);
    console.log('Connected successfully');

    const migrationsDir = path.join(__dirname, '../src/migrations');
    const files = fs.readdirSync(migrationsDir).filter(f => f.endsWith('.sql')).sort();

    for (const file of files) {
      console.log(`\nRunning migration: ${file}`);
      const sqlContent = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
      
      // Split by GO statements
      const batches = sqlContent.split(/\bGO\b/gi).filter(b => b.trim());
      
      for (const batch of batches) {
        if (batch.trim()) {
          try {
            await pool.request().query(batch);
          } catch (err) {
            console.error(`Error in batch: ${err.message}`);
            throw err;
          }
        }
      }
      console.log(`✓ ${file} completed`);
    }

    console.log('\n✓ All migrations completed successfully');
    await pool.close();
  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  }
}

runMigrations();

